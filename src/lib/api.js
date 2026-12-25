// Todas as gravações no Firebase ficam aqui; as telas só chamam estas funções.
import { deleteUser, updateProfile } from "firebase/auth";
import {
  addDoc, collection, deleteDoc, deleteField, doc, getDoc, getDocs, increment,
  query, runTransaction, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch,
} from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { getExtraFields, OTHER_TYPE, toExtraObject } from "./donations";
import { auth, db, storage } from "./firebase";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const FREE_LIMITS = { requestsLeft: 3, donationsLeft: 5 };

export const toData = (snap) => ({ id: snap.id, ...snap.data() });

const newNotification = (batch, data) =>
  batch.set(doc(collection(db, "notifications")), { ...data, createdAt: serverTimestamp() });

const upload = async (path, file) => {
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file);
  return fileRef;
};

/* ---------- Usuários ---------- */

export async function fetchUser(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? toData(snap) : null;
}

export async function ensureUserDoc(user, extra = {}) {
  const userRef = doc(db, "users", user.uid);
  if ((await getDoc(userRef)).exists()) return;
  await setDoc(userRef, {
    displayName: user.displayName || "",
    email: user.email,
    photoURL: user.photoURL || null,
    createdAt: serverTimestamp(),
    ...FREE_LIMITS,
    ...extra,
  });
}

export async function updateUser(changes) {
  await updateProfile(auth.currentUser, changes);
  await updateDoc(doc(db, "users", auth.currentUser.uid), changes);
}

export async function updatePhoto(file) {
  const fileRef = await upload(`profileImages/${auth.currentUser.uid}-${file.name}`, file);
  await updateUser({ photoURL: await getDownloadURL(fileRef) });
}

/** O Firebase só apaga contas com login recente; conferir antes evita apagar os dados e manter a conta. */
export const hasRecentLogin = () =>
  Date.now() - new Date(auth.currentUser.metadata.lastSignInTime) < 4 * 60 * 1000;

export async function deleteAccount() {
  const user = auth.currentUser;
  const available = await getDocs(
    query(collection(db, "donationItems"), where("userId", "==", user.uid), where("status", "==", "disponível"))
  );
  const batch = writeBatch(db);
  available.forEach((snap) => batch.delete(snap.ref));
  batch.delete(doc(db, "users", user.uid));
  await batch.commit();
  await deleteUser(user);
}

export const addPlanCredits = (uid, { requests, donations }) =>
  updateDoc(doc(db, "users", uid), {
    requestsLeft: increment(requests),
    donationsLeft: increment(donations),
  });

/* ---------- Doações ---------- */

const donationRef = (id) => doc(db, "donationItems", id);

// O nome único impede que duas fotos chamadas "imagem.jpg" se sobrescrevam.
const uploadDonationImage = async (file) =>
  (await upload(`donationImages/${auth.currentUser.uid}-${Date.now()}-${file.name}`, file)).fullPath;

const toDonation = ({ title, description, location, latitude, longitude, type, customType, fields }) => ({
  ...toExtraObject(fields),
  title,
  description,
  location,
  latitude,
  longitude,
  donationType: type === OTHER_TYPE ? customType : type,
});

export async function createDonation(form, file) {
  const { uid } = auth.currentUser;
  const imageUrl = await uploadDonationImage(file);
  const batch = writeBatch(db);
  batch.set(doc(collection(db, "donationItems")), {
    ...toDonation(form),
    imageUrl,
    userId: uid,
    status: "disponível",
    createdAt: serverTimestamp(),
  });
  batch.update(doc(db, "users", uid), { donationsLeft: increment(-1) });
  await batch.commit();
}

export async function updateDonation(original, form, file) {
  const removedFields = Object.fromEntries(getExtraFields(original).map(({ name }) => [name, deleteField()]));
  const changes = { ...removedFields, ...toDonation(form) };
  if (file) changes.imageUrl = await uploadDonationImage(file);
  await updateDoc(donationRef(original.id), changes);
  if (file && original.imageUrl) {
    await deleteObject(ref(storage, original.imageUrl)).catch(console.error);
  }
}

export async function fetchDonation(id) {
  const snap = await getDoc(donationRef(id));
  return snap.exists() ? toData(snap) : null;
}

export const deleteDonation = (id) => deleteDoc(donationRef(id));

export async function reportDonation(uid, donationId) {
  const batch = writeBatch(db);
  batch.set(
    doc(db, "users", uid, "hiddenDonations", donationId),
    { reportedAt: serverTimestamp(), donationId },
    { merge: true }
  );
  batch.update(donationRef(donationId), { reportCount: increment(1) });
  await batch.commit();
}

/* ---------- Solicitação, aceite e conclusão ---------- */

export async function hasRequested(uid, donationId) {
  const snap = await getDocs(
    query(
      collection(db, "notifications"),
      where("type", "==", "requestDonation"),
      where("fromUser", "==", uid),
      where("donationId", "==", donationId)
    )
  );
  return !snap.empty;
}

export async function requestDonation(user, userData, donation) {
  const name = user.displayName || user.email;
  const batch = writeBatch(db);
  newNotification(batch, {
    type: "requestDonation",
    status: "pending",
    fromUser: user.uid,
    fromUserName: name,
    fromUserPhoto: user.photoURL || null,
    fromUserRating: userData.rating ?? null,
    toUser: donation.userId,
    donationId: donation.id,
    donationTitle: donation.title,
    message: `O usuário ${name} deseja a sua doação "${donation.title}".`,
  });
  batch.update(doc(db, "users", user.uid), { requestsLeft: increment(-1) });
  await batch.commit();
}

const replyTo = (user, notif) => ({
  status: "unread",
  fromUser: user.uid,
  fromUserName: user.displayName || user.email,
  toUser: notif.fromUser,
  donationId: notif.donationId,
  donationTitle: notif.donationTitle,
});

/** Aceita um pedido, recusa os outros pendentes e abre o chat. Retorna false se a doação não está mais disponível. */
export async function acceptRequest(user, notif) {
  const donation = await fetchDonation(notif.donationId);
  if (donation?.status !== "disponível") return false;

  const pending = await getDocs(
    query(
      collection(db, "notifications"),
      where("donationId", "==", notif.donationId),
      where("status", "==", "pending"),
      where("type", "==", "requestDonation")
    )
  );
  const now = Timestamp.now();
  const chatRef = doc(collection(db, "chats"));
  const batch = writeBatch(db);

  batch.update(donationRef(notif.donationId), {
    status: "em andamento",
    beneficiary: notif.fromUser,
    acceptedAt: now,
    expirationAt: Timestamp.fromMillis(now.toMillis() + WEEK),
  });
  pending.forEach((snap) => {
    if (snap.id !== notif.id) batch.update(snap.ref, { status: "declined" });
  });
  batch.update(doc(db, "notifications", notif.id), { status: "accepted", type: "donationAccepted" });
  batch.set(chatRef, {
    users: [user.uid, notif.fromUser],
    donationId: notif.donationId,
    donationTitle: notif.donationTitle,
    createdAt: serverTimestamp(),
  });
  newNotification(batch, {
    ...replyTo(user, notif),
    type: "requestAccepted",
    chatId: chatRef.id,
    message: `Sua solicitação para a doação "${notif.donationTitle}" foi aceita!`,
  });
  await batch.commit();
  return true;
}

export async function declineRequest(user, notif) {
  const batch = writeBatch(db);
  batch.update(doc(db, "notifications", notif.id), { status: "declined" });
  newNotification(batch, {
    ...replyTo(user, notif),
    type: "requestDeclined",
    message: `Sua solicitação para a doação "${notif.donationTitle}" foi recusada.`,
  });
  await batch.commit();
}

export const markSeen = (notifId) => updateDoc(doc(db, "notifications", notifId), { status: "seen" });

/** Fecha os chats abertos da doação e devolve o id do que estava ativo. */
async function closeChats(batch, donationId) {
  const snap = await getDocs(query(collection(db, "chats"), where("donationId", "==", donationId)));
  const open = snap.docs.filter((chat) => !chat.data().closed);
  open.forEach((chat) => batch.update(chat.ref, { closed: true, closedAt: serverTimestamp() }));
  return open[0]?.id ?? null;
}

export async function concludeDonation({ id, title, userId, beneficiary }) {
  const batch = writeBatch(db);
  const chatId = await closeChats(batch, id);
  batch.update(donationRef(id), { status: "concluido", concludedAt: serverTimestamp() });

  const askForRating = (toUser, fromUser, who) =>
    newNotification(batch, {
      type: "chatClosedEvaluate",
      status: "pending",
      toUser,
      fromUser,
      donationId: id,
      chatId,
      message: `A doação "${title}" foi concluída e o chat foi encerrado. Avalie quem ${who}!`,
    });
  askForRating(beneficiary, userId, "doou para você");
  askForRating(userId, beneficiary, "você beneficiou");
  await batch.commit();
}

export async function giveUpDonation(id) {
  const batch = writeBatch(db);
  await closeChats(batch, id);
  batch.update(donationRef(id), {
    status: "disponível",
    beneficiary: deleteField(),
    acceptedAt: deleteField(),
    expirationAt: deleteField(),
  });
  await batch.commit();
}

export const rateUser = (uid, notif, stars, comment) =>
  runTransaction(db, async (tx) => {
    const targetRef = doc(db, "users", notif.fromUser);
    const target = await tx.get(targetRef);
    if (!target.exists()) throw new Error("Usuário não encontrado");
    const { rating = 0, ratingCount = 0 } = target.data();

    tx.update(targetRef, {
      rating: (rating * ratingCount + stars) / (ratingCount + 1),
      ratingCount: ratingCount + 1,
    });
    tx.update(doc(db, "notifications", notif.id), { status: "evaluated" });
    tx.set(doc(collection(db, "avaliations")), {
      fromUser: uid,
      toUser: notif.fromUser,
      donationId: notif.donationId,
      stars,
      comment,
      createdAt: serverTimestamp(),
    });
  });

/* ---------- Chat e suporte ---------- */

export async function sendMessage(uid, chatId, text) {
  const chatRef = doc(db, "chats", chatId);
  await addDoc(collection(chatRef, "messages"), { text, senderId: uid, createdAt: serverTimestamp() });
  await updateDoc(chatRef, { lastMessageAt: serverTimestamp() });
}

export const createTicket = (user, ticket) =>
  addDoc(collection(db, "supportTickets"), {
    ...ticket,
    userId: user.uid,
    userEmail: user.email,
    status: "open",
    createdAt: serverTimestamp(),
  });
