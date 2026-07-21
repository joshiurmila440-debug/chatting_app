var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");

// src/lib/firebase-server.ts
var import_app = require("firebase-admin/app");
var import_firestore = require("firebase-admin/firestore");
var db = null;
var isFirebaseConnected = false;
function initFirebase() {
  if (db) {
    return { db, isFirebaseConnected };
  }
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n") : null;
  if (projectId && clientEmail && privateKey) {
    try {
      if ((0, import_app.getApps)().length === 0) {
        (0, import_app.initializeApp)({
          credential: (0, import_app.cert)({
            projectId,
            clientEmail,
            privateKey
          })
        });
      }
      db = (0, import_firestore.getFirestore)();
      isFirebaseConnected = true;
      console.log("\u{1F525} Firebase Admin SDK initialized successfully.");
    } catch (error) {
      console.error("\u274C Failed to initialize Firebase Admin SDK:", error);
    }
  } else {
    console.log("\u2139\uFE0F Firebase credentials not fully configured in environment. Using robust local JSON fallback system.");
  }
  return { db, isFirebaseConnected };
}
async function getCollectionData(collectionName) {
  const { db: db2 } = initFirebase();
  if (!db2) return null;
  try {
    const snapshot = await db2.collection(collectionName).get();
    const data = [];
    snapshot.forEach((doc) => {
      data.push({ id: doc.id, ...doc.data() });
    });
    return data;
  } catch (err) {
    console.error(`Error reading collection ${collectionName} from Firestore:`, err);
    return null;
  }
}
async function setDocument(collectionName, docId, data) {
  const { db: db2 } = initFirebase();
  if (!db2) return false;
  try {
    await db2.collection(collectionName).doc(docId).set(data, { merge: true });
    return true;
  } catch (err) {
    console.error(`Error writing document ${docId} to collection ${collectionName} in Firestore:`, err);
    return false;
  }
}
async function deleteDocument(collectionName, docId) {
  const { db: db2 } = initFirebase();
  if (!db2) return false;
  try {
    await db2.collection(collectionName).doc(docId).delete();
    return true;
  } catch (err) {
    console.error(`Error deleting document ${docId} from collection ${collectionName} in Firestore:`, err);
    return false;
  }
}

// server.ts
import_dotenv.default.config();
var app = (0, import_express.default)();
app.use(import_express.default.json());
var CREDENTIALS_FILE = import_path.default.join(process.cwd(), "admin-config.json");
var adminCredentials = {
  username: "nexus_admin",
  password: "demo-admin-secure",
  email: "admin@nexus.local",
  isSet: false
};
var violationReports = [];
var BAD_WORDS = ["fuck", "shit", "bitch", "muji", "lado", "chikne", "jatha", "radi"];
try {
  if (import_fs.default.existsSync(CREDENTIALS_FILE)) {
    const fileData = import_fs.default.readFileSync(CREDENTIALS_FILE, "utf-8");
    if (fileData.trim()) {
      const parsed = JSON.parse(fileData);
      adminCredentials.username = parsed.username || "nexus_admin";
      adminCredentials.password = parsed.password || "demo-admin-secure";
      adminCredentials.email = parsed.email || "admin@nexus.local";
      adminCredentials.isSet = parsed.isSet ?? true;
    }
  }
} catch (err) {
  console.error("Error reading admin credentials:", err);
}
function saveAdminCredentials() {
  try {
    import_fs.default.writeFileSync(CREDENTIALS_FILE, JSON.stringify(adminCredentials, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving admin credentials:", err);
  }
}
var AUDIT_LOGS_FILE = import_path.default.join(process.cwd(), "audit-logs.json");
var auditLogs = [];
var defaultLogs = [
  {
    id: "log-1",
    timestamp: new Date(Date.now() - 36e5 * 24 * 2).toISOString(),
    action: "SYSTEM_INIT",
    actor: "system_kernel",
    details: "Decentralized Nexus Cryptographic Gateway initialized under TLS 1.3 standard.",
    ipAddress: "127.0.0.1"
  },
  {
    id: "log-2",
    timestamp: new Date(Date.now() - 36e5 * 4).toISOString(),
    action: "PEER_CONNECTED",
    actor: "system_admin",
    details: "Secure peer-to-peer connection handshake established with alex_nexus node.",
    ipAddress: "192.168.1.15"
  },
  {
    id: "log-3",
    timestamp: new Date(Date.now() - 36e5 * 2).toISOString(),
    action: "CREDENTIALS_SETUP",
    actor: "system_admin",
    details: "Master admin verification keys encrypted and configuration persisted to storage.",
    ipAddress: "127.0.0.1"
  }
];
try {
  if (import_fs.default.existsSync(AUDIT_LOGS_FILE)) {
    const fileData = import_fs.default.readFileSync(AUDIT_LOGS_FILE, "utf-8");
    if (fileData.trim()) {
      auditLogs = JSON.parse(fileData);
    }
  }
  if (!auditLogs || auditLogs.length === 0) {
    auditLogs = defaultLogs;
    import_fs.default.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify(auditLogs, null, 2), "utf-8");
  }
} catch (err) {
  console.error("Error loading/saving audit logs:", err);
  auditLogs = defaultLogs;
}
function saveAuditLogs() {
  try {
    import_fs.default.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify(auditLogs, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing audit logs:", err);
  }
}
function addAuditLog(action, actor, details, ipAddress = "127.0.0.1") {
  const newLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1e3)}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    action,
    actor,
    details,
    ipAddress
  };
  auditLogs.unshift(newLog);
  saveAuditLogs();
  syncAuditLogToFirebase(newLog);
}
var PORT = 3e3;
var aiClient = null;
if (process.env.GEMINI_API_KEY) {
  aiClient = new import_genai.GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
var systemMetrics = {
  activeNodes: 412,
  systemLoad: 12.4,
  decryptionThroughput: 154.2,
  // KB/s
  averageLatency: 23,
  // ms
  integrityScore: 100,
  // %
  bytesEncrypted: 1048576 * 14.5,
  // Total Bytes
  totalSynchronizedNodes: 8
};
setInterval(() => {
  systemMetrics.activeNodes = 410 + Math.floor(Math.random() * 8);
  systemMetrics.systemLoad = parseFloat((10 + Math.random() * 5).toFixed(1));
  systemMetrics.decryptionThroughput = parseFloat((140 + Math.random() * 30).toFixed(1));
  systemMetrics.averageLatency = 18 + Math.floor(Math.random() * 10);
  systemMetrics.bytesEncrypted += Math.floor(Math.random() * 512 + 128);
}, 2e3);
var appUsers = [];
var registeredContacts = [
  {
    id: "openai_chatgpt_ai",
    name: "ChatGPT AI Assistant \u{1F916}",
    avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150&h=150",
    status: "Online AI Companion",
    preview: "Namaste! Speak with our advanced ChatGPT/Gemini AI.",
    unread: 0
  },
  {
    id: "alex_nexus",
    name: "Alex Nexus",
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAuyoNqS_610Ad63_PITEE4sndlZPvcN185QfXvpcdjlbYCsWgs5pFD0ho1lY6HWlM02tVKsw6JA8khSIJUuw279I1L-g3lHItb2WB68w8acufdX87GIzbp2IHdzFUVg3n3z0pB2n5HT4euWMz9SNq03PSdR8_iMhh_WcLlG61aOsA-OeLg-u_PYWTGnraepjgnsgoie0kBmJZtPVLTRxMbMTgew0ekgcVm1Gk95dVYOFqHQ5GiQa9aPcKKVErLkBarUuFE3PTdt7Y",
    status: "Online",
    preview: "Look at this visualization. The throughput is up by 40%.",
    unread: 1
  },
  {
    id: "design_circle",
    name: "Nexus Design Circle \u{1F310}",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150&h=150",
    status: "3 Nodes Active",
    preview: "Marcus Wright: Hey circle, check the new glass textures...",
    unread: 0
  }
];
var friendSuggestions = [
  {
    id: "elena_vance",
    name: "Elena Vance",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150",
    coverPhoto: "https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&q=80&w=600&h=200",
    dob: "1995-10-14",
    status: "Secure Auditing Core",
    bio: "Nexus security auditing engineer. Passionate about zero-knowledge routing. Let's do a key exchange!",
    location: "Lalitpur, Nepal",
    mutualFriends: 4,
    relationStatus: "none"
  },
  {
    id: "samir_shrestha",
    name: "Samir Shrestha",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150&h=150",
    coverPhoto: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&q=80&w=600&h=200",
    dob: "1992-05-22",
    status: "P2P Architect",
    bio: "Kathmandu-based systems engineer. Passionate about privacy, open source, and offline sync engines.",
    location: "Kathmandu, Nepal",
    mutualFriends: 2,
    relationStatus: "received_request"
  },
  {
    id: "aarati_tamang",
    name: "Aarati Tamang",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150&h=150",
    coverPhoto: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&q=80&w=600&h=200",
    dob: "1998-11-03",
    status: "Quantum Cryptographer",
    bio: "Analyzing zero-knowledge protocols, verifiable delay functions, and post-quantum cryptography standards.",
    location: "Pokhara, Nepal",
    mutualFriends: 7,
    relationStatus: "received_request"
  },
  {
    id: "karan_sharma",
    name: "Karan Sharma",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150",
    status: "Smart Contract Auditor",
    bio: "Blockchain systems expert, decentralization builder, and offline handshaker.",
    location: "Bhaktapur, Nepal",
    mutualFriends: 1,
    relationStatus: "none"
  },
  {
    id: "smriti_thapa",
    name: "Smriti Thapa",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150&h=150",
    status: "Glassmorphism UI Specialist",
    bio: "Designing clean, highly responsive tactile user interfaces for safe human communication.",
    location: "Kirtipur, Nepal",
    mutualFriends: 5,
    relationStatus: "none"
  }
];
var chats = {
  "openai_chatgpt_ai": [
    {
      id: "ai-welcome",
      sender: "Hamra Kura AI \u{1F916}",
      senderId: "openai_chatgpt_ai",
      receiverId: "you",
      avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150&h=150",
      text: "\u0928\u092E\u0938\u094D\u0924\u0947 \u0930 \u0938\u094D\u0935\u093E\u0917\u0924 \u091B! \u092E \u0924\u092A\u093E\u0908\u0902\u0915\u094B '\u0939\u093E\u092E\u094D\u0930\u093E \u0915\u0941\u0930\u093E' ChatGPT \u090F\u0906\u0908 \u0938\u0939\u093E\u092F\u0915 (Gemini Engine) \u0939\u0941\u0901\u0964 \u092E \u092F\u0939\u093E\u0901 \u0924\u092A\u093E\u0908\u0902\u0938\u0901\u0917 \u0928\u0947\u092A\u093E\u0932\u0940 \u0935\u093E \u0905\u0919\u094D\u0917\u094D\u0930\u0947\u091C\u0940\u092E\u093E \u0915\u0941\u0930\u093E\u0915\u093E\u0928\u0940 \u0917\u0930\u094D\u0928 \u0924\u092F\u093E\u0930 \u091B\u0941\u0964 \u092E\u0932\u093E\u0908 \u091C\u0947 \u092A\u0928\u093F \u0938\u094B\u0927\u094D\u0928\u0941\u0939\u094B\u0938\u094D!\n\nNamaste! I am your AI companion powered by Gemini. Ask me about our app, translation, coding, or anything you like!",
      timestamp: "11:00 AM",
      isMe: false,
      status: "seen",
      createdAtTime: Date.now() - 6e4
    }
  ],
  "alex_nexus": [
    {
      id: "msg-12435",
      sender: "Alex Nexus",
      senderId: "alex_nexus",
      receiverId: "you",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAuyoNqS_610Ad63_PITEE4sndlZPvcN185QfXvpcdjlbYCsWgs5pFD0ho1lY6HWlM02tVKsw6JA8khSIJUuw279I1L-g3lHItb2WB68w8acufdX87GIzbp2IHdzFUVg3n3z0pB2n5HT4euWMz9SNq03PSdR8_iMhh_WcLlG61aOsA-OeLg-u_PYWTGnraepjgnsgoie0kBmJZtPVLTRxMbMTgew0ekgcVm1Gk95dVYOFqHQ5GiQa9aPcKKVErLkBarUuFE3PTdt7Y",
      text: "Hey! Have you seen the latest updates on the Nexus Protocol? The new encryption layers are insane. \u{1F680}",
      timestamp: "10:24 AM",
      isMe: false,
      status: "seen",
      createdAtTime: Date.now() - 36e5 * 2
    },
    {
      id: "msg-22123",
      sender: "You",
      senderId: "you",
      receiverId: "alex_nexus",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuD0PwW95N1BhqUik-K3Yb2dSVZuqFGT8GAia7EBY5QjH0ywxYjp1P-czxcYShAAz0La1KXJZXLZhS_pi-NT5izxiACcfKYrTp7o0xm1QBRZloGiJc2vqGjwlAc0KTrtR68lHF3CCSCcSrLeu3vF28iRrdOR_NkboMHaxx2lax3I-oF0A889ZdDmWJCT7Ob7v2ZFMGnV0uxHJEcv-FoapGrDZt22HTfisUJB2Zj0PMPMQ71IatpaYGjZpET_Q4eL54ro-uqUxh1PgFc",
      text: "Absolutely. I just pushed the core logic for the glassmorphism UI. It feels weightless. Check the repo!",
      timestamp: "10:26 AM",
      isMe: true,
      status: "seen",
      createdAtTime: Date.now() - 36e5 * 2 + 12e4
    },
    {
      id: "msg-31231",
      sender: "Alex Nexus",
      senderId: "alex_nexus",
      receiverId: "you",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAuyoNqS_610Ad63_PITEE4sndlZPvcN185QfXvpcdjlbYCsWgs5pFD0ho1lY6HWlM02tVKsw6JA8khSIJUuw279I1L-g3lHItb2WB68w8acufdX87GIzbp2IHdzFUVg3n3z0pB2n5HT4euWMz9SNq03PSdR8_iMhh_WcLlG61aOsA-OeLg-u_PYWTGnraepjgnsgoie0kBmJZtPVLTRxMbMTgew0ekgcVm1Gk95dVYOFqHQ5GiQa9aPcKKVErLkBarUuFE3PTdt7Y",
      text: "Look at this visualization. The throughput is up by 40%.",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBo82loM8OgjOcyQeRKNvPpzZn7o5iUROkViLJmwfo9AxaJWi19lQDiyUFdJFnFRpfPDtBsz_MnEemn-YVII-V9vzwVwfKHQWXd_fDzUMkcMNz1QMZDTY_ZCJizJTBjnM84_8YPDYYgyqHjcoERrIn_7OQlZVcjAmUAu9_sgwT93k_wk6HcxHfK68y_XrM8AAzjIW-5g8zliqhsrGU9O2ObYa6PN1Dt1UUw9RT93TXucyNssBMeqaDsP1ycC_afIGepKxy3Psj0Tn0",
      timestamp: "10:27 AM",
      isMe: false,
      status: "seen",
      createdAtTime: Date.now() - 36e5 * 2 + 18e4
    },
    {
      id: "msg-44123",
      sender: "You",
      senderId: "you",
      receiverId: "alex_nexus",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuD0PwW95N1BhqUik-K3Yb2dSVZuqFGT8GAia7EBY5QjH0ywxYjp1P-czxcYShAAz0La1KXJZXLZhS_pi-NT5izxiACcfKYrTp7o0xm1QBRZloGiJc2vqGjwlAc0KTrtR68lHF3CCSCcSrLeu3vF28iRrdOR_NkboMHaxx2lax3I-oF0A889ZdDmWJCT7Ob7v2ZFMGnV0uxHJEcv-FoapGrDZt22HTfisUJB2Zj0PMPMQ71IatpaYGjZpET_Q4eL54ro-uqUxh1PgFc",
      text: "Incredible work. Let's merge it after the sync.",
      timestamp: "10:28 AM",
      isMe: true,
      status: "seen",
      createdAtTime: Date.now() - 36e5 * 2 + 24e4
    }
  ],
  "elena_vance": [
    {
      id: "elena-1",
      sender: "Elena Vance",
      senderId: "elena_vance",
      receiverId: "you",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
      text: "The protocol update is live! Check it out.",
      timestamp: "12:45 PM",
      isMe: false,
      status: "seen",
      createdAtTime: Date.now() - 36e5
    },
    {
      id: "elena-2",
      sender: "You",
      senderId: "you",
      receiverId: "elena_vance",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuD0PwW95N1BhqUik-K3Yb2dSVZuqFGT8GAia7EBY5QjH0ywxYjp1P-czxcYShAAz0La1KXJZXLZhS_pi-NT5izxiACcfKYrTp7o0xm1QBRLoGiJc2vqGjwlAc0KTrtR68lHF3CCSCcSrLeu3vF28iRrdOR_NkboMHaxx2lax3I-oF0A889ZdDmWJCT7Ob7v2ZFMGnV0uxHJEcv-FoapGrDZt22HTfisUJB2Zj0PMPMQ71IatpaYGjZpET_Q4eL54ro-uqUxh1PgFc",
      text: "Confirm, I am seeing excellent throughput on node clusters.",
      timestamp: "12:50 PM",
      isMe: true,
      status: "seen",
      createdAtTime: Date.now() - 36e5 + 3e5
    }
  ],
  "design_circle": [
    {
      id: "grp-1",
      sender: "Marcus Wright",
      senderId: "marcus_wright",
      receiverId: "design_circle",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
      text: "Hey circle, check the new glass textures on slide 2.",
      timestamp: "11:20 AM",
      isMe: false,
      status: "seen",
      createdAtTime: Date.now() - 18e5
    }
  ]
};
var DB_FILE = import_path.default.join(process.cwd(), "nexus-db.json");
try {
  if (import_fs.default.existsSync(DB_FILE)) {
    const fileData = import_fs.default.readFileSync(DB_FILE, "utf-8");
    if (fileData.trim()) {
      const parsed = JSON.parse(fileData);
      if (parsed.registeredContacts) registeredContacts = parsed.registeredContacts;
      if (parsed.friendSuggestions) friendSuggestions = parsed.friendSuggestions;
      if (parsed.chats) chats = parsed.chats;
      if (parsed.appUsers) appUsers = parsed.appUsers;
    }
  }
} catch (err) {
  console.error("Error loading db:", err);
}
function saveToDb() {
  try {
    import_fs.default.writeFileSync(DB_FILE, JSON.stringify({
      registeredContacts,
      friendSuggestions,
      chats,
      appUsers
    }, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing db:", err);
  }
}
setInterval(saveToDb, 3e3);
function syncUserToFirebase(user) {
  setDocument("appUsers", user.id, user);
}
function syncContactToFirebase(contact) {
  setDocument("registeredContacts", contact.id, contact);
}
function syncFriendToFirebase(friend) {
  setDocument("friendSuggestions", friend.id, friend);
}
function syncMessageToFirebase(channelId, message) {
  setDocument("chats", message.id, {
    ...message,
    channelId
  });
}
function syncAuditLogToFirebase(log) {
  setDocument("auditLogs", log.id, log);
}
function syncCloudBackupToFirebase(backup) {
  setDocument("cloudBackups", backup.backupId, backup);
}
async function syncFromFirebase() {
  const { isFirebaseConnected: isFirebaseConnected2 } = initFirebase();
  if (!isFirebaseConnected2) return;
  console.log("\u{1F504} Syncing initial application state from Firebase Firestore...");
  try {
    const fbUsers = await getCollectionData("appUsers");
    if (fbUsers && fbUsers.length > 0) {
      console.log(`- Synced ${fbUsers.length} users from Firestore.`);
      appUsers = fbUsers;
    } else {
      console.log("- Firestore appUsers is empty. Seeding current memory users...");
      appUsers.forEach(syncUserToFirebase);
    }
    const fbContacts = await getCollectionData("registeredContacts");
    if (fbContacts && fbContacts.length > 0) {
      console.log(`- Synced ${fbContacts.length} contacts from Firestore.`);
      registeredContacts = fbContacts;
    } else {
      console.log("- Firestore registeredContacts is empty. Seeding defaults...");
      registeredContacts.forEach(syncContactToFirebase);
    }
    const fbSuggestions = await getCollectionData("friendSuggestions");
    if (fbSuggestions && fbSuggestions.length > 0) {
      console.log(`- Synced ${fbSuggestions.length} friend suggestions from Firestore.`);
      friendSuggestions = fbSuggestions;
    } else {
      console.log("- Firestore friendSuggestions is empty. Seeding defaults...");
      friendSuggestions.forEach(syncFriendToFirebase);
    }
    const fbChats = await getCollectionData("chats");
    if (fbChats && fbChats.length > 0) {
      const chatsMap = {};
      fbChats.forEach((item) => {
        const channel = item.channelId;
        if (!chatsMap[channel]) chatsMap[channel] = [];
        chatsMap[channel].push(item);
      });
      Object.keys(chatsMap).forEach((channel) => {
        chatsMap[channel].sort((a, b) => (a.createdAtTime || 0) - (b.createdAtTime || 0));
      });
      console.log(`- Synced ${fbChats.length} messages across ${Object.keys(chatsMap).length} channels.`);
      chats = chatsMap;
    } else {
      console.log("- Firestore chats is empty. Seeding message history...");
      Object.keys(chats).forEach((channelId) => {
        chats[channelId].forEach((msg) => syncMessageToFirebase(channelId, msg));
      });
    }
    const fbAuditLogs = await getCollectionData("auditLogs");
    if (fbAuditLogs && fbAuditLogs.length > 0) {
      console.log(`- Synced ${fbAuditLogs.length} audit logs from Firestore.`);
      auditLogs = fbAuditLogs;
      auditLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } else {
      console.log("- Firestore auditLogs is empty. Seeding active logs...");
      auditLogs.forEach(syncAuditLogToFirebase);
    }
    const fbCloudBackups = await getCollectionData("cloudBackups");
    if (fbCloudBackups && fbCloudBackups.length > 0) {
      console.log(`- Synced ${fbCloudBackups.length} cloud backups from Firestore.`);
      cloudBackups.length = 0;
      fbCloudBackups.forEach((b) => cloudBackups.push(b));
    } else {
      console.log("- Firestore cloudBackups is empty. Seeding backups...");
      cloudBackups.forEach(syncCloudBackupToFirebase);
    }
    console.log("\u2705 Initial application state synced from Firebase Firestore successfully.");
  } catch (err) {
    console.error("\u274C Error syncing from Firebase Firestore:", err);
  }
}
syncFromFirebase();
var cloudBackups = [
  {
    backupId: "vault-ba91ff",
    username: "nexus_test_key",
    fileName: "nexus-identity-ba91ff.vault",
    fileSize: 1048,
    // 1.0 KB
    timestamp: "2026-05-24 16:34:21 UTC",
    signature: "ed25519-sig-81F93A90C",
    keySummary: "\u{1F511} Ed25519 Ephemeral Pair (Primary Encrypter)"
  }
];
app.get("/api/metrics", (req, res) => {
  res.json({
    success: true,
    metrics: {
      ...systemMetrics,
      vaultFiles: cloudBackups.length,
      cloudStorageBytes: cloudBackups.reduce((sum, item) => sum + item.fileSize, 0)
    }
  });
});
app.get("/api/contacts", (req, res) => {
  res.json({
    success: true,
    contacts: registeredContacts
  });
});
app.post("/api/contacts", (req, res) => {
  const { id, name, avatar, status } = req.body;
  if (!id || !name) {
    return res.status(400).json({ success: false, error: "Contact ID and name are required." });
  }
  const normalizedId = id.toLowerCase().replace(/[^a-z0-9_]/g, "");
  const existing = registeredContacts.find((c) => c.id === normalizedId);
  if (existing) {
    return res.status(400).json({ success: false, error: "Peer already registered in E2EE clusters!" });
  }
  const avatars = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150&h=150",
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150&h=150",
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150&h=150",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150&h=150"
  ];
  const chosenAvatar = avatar || avatars[Math.floor(Math.random() * avatars.length)];
  const newContact = {
    id: normalizedId,
    name,
    avatar: chosenAvatar,
    status: status || "Online",
    preview: "Secure handshake initialized. Type a message.",
    unread: 1
  };
  registeredContacts.push(newContact);
  syncContactToFirebase(newContact);
  const welcomeMessage = {
    id: `msg-welcome-${Date.now()}`,
    sender: name,
    senderId: normalizedId,
    receiverId: "you",
    avatar: chosenAvatar,
    text: `Hello! I have joined your peer-to-peer list. Secure envelope key approved.`,
    timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    isMe: false,
    status: "seen",
    createdAtTime: Date.now() - 500
  };
  chats[normalizedId] = [welcomeMessage];
  syncMessageToFirebase(normalizedId, welcomeMessage);
  res.json({
    success: true,
    contact: newContact
  });
});
app.get("/api/friends/suggestions", (req, res) => {
  res.json({
    success: true,
    suggestions: friendSuggestions
  });
});
app.post("/api/friends/request", (req, res) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ success: false, error: "Profile ID is required." });
  }
  const suggestion = friendSuggestions.find((s) => s.id === id);
  if (!suggestion) {
    return res.status(404).json({ success: false, error: "Profile not found." });
  }
  if (suggestion.relationStatus === "friends") {
    return res.status(400).json({ success: false, error: "Already friends!" });
  }
  suggestion.relationStatus = "sent_request";
  syncFriendToFirebase(suggestion);
  res.json({
    success: true,
    message: "Friend request sent successfully!",
    suggestion
  });
});
app.post("/api/friends/cancel", (req, res) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ success: false, error: "Profile ID is required." });
  }
  const suggestion = friendSuggestions.find((s) => s.id === id);
  if (suggestion) {
    suggestion.relationStatus = "none";
    syncFriendToFirebase(suggestion);
  }
  res.json({
    success: true,
    message: "Friend request cancelled.",
    id
  });
});
app.post("/api/friends/respond", (req, res) => {
  const { id, action } = req.body;
  if (!id || !action) {
    return res.status(400).json({ success: false, error: "ID and Action are required." });
  }
  const suggestionIndex = friendSuggestions.findIndex((s) => s.id === id);
  if (suggestionIndex === -1) {
    return res.status(404).json({ success: false, error: "Friend request or suggestion not found." });
  }
  const suggestion = friendSuggestions[suggestionIndex];
  if (action === "accept") {
    suggestion.relationStatus = "friends";
    syncFriendToFirebase(suggestion);
    const exists = registeredContacts.find((c) => c.id === id);
    if (!exists) {
      const newContact = {
        id: suggestion.id,
        name: suggestion.name,
        avatar: suggestion.avatar,
        status: "Online",
        preview: "Handshake established. Start exchanging secure payloads.",
        unread: 1
      };
      registeredContacts.push(newContact);
      syncContactToFirebase(newContact);
      const welcomeMessage = {
        id: `msg-welcome-${Date.now()}`,
        sender: suggestion.name,
        senderId: suggestion.id,
        receiverId: "you",
        avatar: suggestion.avatar,
        text: `Dhanyabad! (Thank you!) Our cryptographic peer handshake is complete. Let's do some 'Hamra Kura' here. \u{1F512}`,
        timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isMe: false,
        status: "seen",
        createdAtTime: Date.now()
      };
      chats[id] = [welcomeMessage];
      syncMessageToFirebase(id, welcomeMessage);
    }
    res.json({
      success: true,
      message: "Friend request accepted successfully!",
      suggestion
    });
  } else {
    suggestion.relationStatus = "none";
    syncFriendToFirebase(suggestion);
    res.json({
      success: true,
      message: "Friend request declined.",
      suggestion
    });
  }
});
app.post("/api/friends/remove", (req, res) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ success: false, error: "ID is required." });
  }
  const suggestion = friendSuggestions.find((s) => s.id === id);
  if (suggestion) {
    suggestion.relationStatus = "none";
    syncFriendToFirebase(suggestion);
  }
  const index = registeredContacts.findIndex((c) => c.id === id);
  if (index !== -1) {
    registeredContacts.splice(index, 1);
    deleteDocument("registeredContacts", id);
  }
  res.json({
    success: true,
    message: "Friend connection removed successfully.",
    id
  });
});
app.delete("/api/messages/:channelId", (req, res) => {
  const { channelId } = req.params;
  if (chats[channelId]) {
    chats[channelId] = [];
    saveToDb();
    const contact = registeredContacts.find((c) => c.id === channelId);
    if (contact) {
      contact.unread = 0;
      contact.preview = "Chat cleared.";
    }
    res.json({ success: true, message: "Chat cleared successfully." });
  } else {
    res.status(404).json({ success: false, error: "Channel not found." });
  }
});
app.get("/api/messages/:channelId", (req, res) => {
  const { channelId } = req.params;
  const messages = chats[channelId] || [];
  const now = Date.now();
  messages.forEach((msg) => {
    if (msg.isMe && msg.createdAtTime) {
      const elapsed = now - msg.createdAtTime;
      if (msg.status === "sent" && elapsed > 1500) {
        msg.status = "delivered";
      } else if (msg.status === "delivered" && elapsed > 3500) {
        msg.status = "seen";
      }
    }
  });
  res.json({
    success: true,
    channelId,
    messages
  });
});
app.post("/api/messages/:channelId", (req, res) => {
  const { channelId } = req.params;
  const { text, image, fileData, audio, sender, senderId, avatar } = req.body;
  if (!text && !image && !fileData && !audio) {
    return res.status(400).json({ success: false, error: "Empty message payload is invalid." });
  }
  const isMe = senderId === "you" || !senderId;
  const isFriendSuggestion = friendSuggestions.find((s) => s.id === channelId);
  const isContact = registeredContacts.find((c) => c.id === channelId);
  if (isMe && isFriendSuggestion && isFriendSuggestion.relationStatus !== "friends" && !isContact) {
    const existingMessages = chats[channelId] || [];
    const myMessagesCount = existingMessages.filter((m) => m.isMe).length;
    if (myMessagesCount >= 3) {
      return res.status(403).json({ success: false, error: "Tapaile 3 ota message matra pathauna saknu hunxa. Uha le accept garepaxi aru message pathauna saknu hunechha (Message Limit Reached)." });
    }
  }
  let hasBadWords = false;
  if (text) {
    const lowerText = text.toLowerCase();
    hasBadWords = BAD_WORDS.some((word) => lowerText.includes(word));
  }
  if (hasBadWords) {
    violationReports.push({
      id: `viol-${Date.now()}`,
      senderId: senderId || "unknown",
      sender: sender || "User",
      text,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    addAuditLog("CONTENT_VIOLATION", sender || "User", `System detected inappropriate content from user.`, req.ip || "127.0.0.1");
  }
  const newMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    sender: sender || "You",
    senderId: senderId || "you",
    receiverId: isMe ? channelId : "you",
    avatar: avatar || "https://lh3.googleusercontent.com/aida-public/AB6AXuD0PwW95N1BhqUik-K3Yb2dSVZuqFGT8GAia7EBY5QjH0ywxYjp1P-czxcYShAAz0La1KXJZXLZhS_pi-NT5izxiACcfKYrTp7o0xm1QBRZloGiJc2vqGjwlAc0KTrtR68lHF3CCSCcSrLeu3vF28iRrdOR_NkboMHaxx2lax3I-oF0A889ZdDmWJCT7Ob7v2ZFMGnV0uxHJEcv-FoapGrDZt22HTfisUJB2Zj0PMPMQ71IatpaYGjZpET_Q4eL54ro-uqUxh1PgFc",
    text: text || "",
    image,
    fileData,
    audio,
    timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    isMe,
    status: isMe ? "sent" : "seen",
    createdAtTime: Date.now()
  };
  if (!chats[channelId]) {
    chats[channelId] = [];
  }
  chats[channelId].push(newMessage);
  syncMessageToFirebase(channelId, newMessage);
  const contact = (contactId) => registeredContacts.find((c) => c.id === contactId);
  const targetContact = contact(channelId);
  if (targetContact) {
    targetContact.preview = text ? text.length > 50 ? text.substring(0, 50) + "..." : text : "Image packet transmitted.";
    if (!isMe) {
      targetContact.unread += 1;
    }
    syncContactToFirebase(targetContact);
  }
  systemMetrics.bytesEncrypted += text ? text.length * 2 : 1024 * 14;
  if (channelId === "openai_chatgpt_ai" && isMe) {
    setTimeout(async () => {
      try {
        let aiText = "";
        const historyText = chats["openai_chatgpt_ai"] || [];
        if (aiClient) {
          const contents = historyText.map((msg) => ({
            role: msg.isMe ? "user" : "model",
            parts: [{ text: msg.text }]
          }));
          const systemInstruction = `You are "Hamra Kura ChatGPT AI \u{1F1F3}\u{1F1F5}", an intelligent, extraordinarily friendly, and helpful AI chatbot residing inside the "Hamra Kura" P2P cryptography messaging platform.
You support bilingual conversations in English and \u0928\u0947\u092A\u093E\u0932\u0940 (Nepali) seamlessly. Always align your response language with the user's input.
Provide helpful, polite, and engaging answers. Keep formatting neat and concise for easy reading on a mobile-sized dashboard chat screen.`;
          const response = await aiClient.models.generateContent({
            model: "gemini-3.5-flash",
            contents,
            config: {
              systemInstruction
            }
          });
          aiText = response.text || "\u0928\u092E\u0938\u094D\u0924\u0947! \u092E \u0924\u092A\u093E\u0908\u0902\u0915\u094B \u0938\u0928\u094D\u0926\u0947\u0936 \u092A\u094D\u0930\u0936\u094B\u0927\u0928 \u0917\u0930\u094D\u0926\u0948\u091B\u0941\u0964 \u0915\u0943\u092A\u092F\u093E \u0915\u0947\u0939\u0940 \u0915\u094D\u0937\u0923\u092E\u093E \u092A\u0941\u0928\u0903 \u0939\u0947\u0930\u094D\u0928\u0941\u0939\u094B\u0938\u094D\u0964";
        } else {
          const userMsg = (text || "").toLowerCase();
          if (userMsg.includes("namaste") || userMsg.includes("\u0928\u092E\u0938\u094D\u0915\u093E\u0930") || userMsg.includes("\u0928\u092E\u0938\u094D\u0924\u0947")) {
            aiText = `\u0928\u092E\u0938\u094D\u0924\u0947 \u0939\u091C\u0941\u0930! \u092E \u0939\u093E\u092E\u094D\u0930\u094B \u0915\u0941\u0930\u093E \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u090F\u0906\u0908 (ChatGPT) \u091A\u094D\u092F\u093E\u091F \u0938\u0939\u092F\u094B\u0917\u0940 \u0939\u0941\u0901\u0964 \u0924\u092A\u093E\u0908\u0902\u0932\u093E\u0908 \u092F\u0939\u093E\u0901 \u0938\u094D\u0935\u093E\u0917\u0924 \u091B! \u092E \u0905\u0939\u093F\u0932\u0947 \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u092E\u094B\u0921\u092E\u093E \u0938\u0941\u091A\u093E\u0930\u0941 \u091B\u0941\u0964 \u0915\u0943\u092A\u092F\u093E \u0906\u092B\u094D\u0928\u094B \u092A\u094D\u0930\u0936\u094D\u0928 \u0938\u094B\u0927\u094D\u0928\u0941\u0939\u094B\u0938\u094D\u0964 

(Note: \u0924\u092A\u093E\u0908\u0902\u0932\u0947 Settings > Secrets \u092E\u093E GEMINI_API_KEY \u0930\u093E\u0916\u094D\u0928\u0941\u092D\u090F\u092E\u093E \u092E \u0905\u091D\u0948 \u0938\u094D\u092E\u093E\u0930\u094D\u091F \u0930 \u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u0909\u0924\u094D\u0924\u0930\u0939\u0930\u0942 \u0926\u093F\u0928 \u0938\u0915\u094D\u0928\u0947\u091B\u0941!)`;
          } else if (userMsg.includes("hello") || userMsg.includes("hi") || userMsg.includes("hey")) {
            aiText = `Hello there! I am your Hamra Kura ChatGPT AI Companion. Since the real AI engine is in sandbox mode, I am replying via local secure buffer. How can I help you today? Please feel free to write in English or Nepali!`;
          } else {
            aiText = `[\u0939\u093E\u092E\u094D\u0930\u094B \u0915\u0941\u0930\u093E \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u090F\u0906\u0908 (Offline Mode)]

\u0924\u092A\u093E\u0908\u0902\u0915\u094B \u0938\u0928\u094D\u0926\u0947\u0936 \u092A\u094D\u0930\u093E\u092A\u094D\u0924 \u092D\u092F\u094B: "${text}"

\u092E \u0924\u092A\u093E\u0908\u0902\u0915\u094B \u0915\u0941\u0930\u093E \u092C\u0941\u091D\u094D\u0928 \u0938\u0915\u094D\u091B\u0941! \u092F\u094B \u092E\u094D\u092F\u093E\u0938\u0947\u091C\u093F\u0919 \u092A\u094D\u0932\u0947\u091F\u092B\u0930\u094D\u092E \u092A\u0942\u0930\u094D\u0923 \u0930\u0942\u092A\u092E\u093E \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0930 \u0935\u093F\u0915\u0947\u0928\u094D\u0926\u094D\u0930\u0940\u0915\u0943\u0924 \u091B\u0964 \u092F\u0938 \u0925\u094D\u0930\u0947\u0921\u092E\u093E \u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 ChatGPT \u0905\u0928\u0941\u0915\u0942\u0932 \u0915\u0941\u0930\u093E\u0915\u093E\u0928\u0940 \u0938\u0941\u091A\u093E\u0930\u0941 \u0917\u0930\u094D\u0928\u0915\u094B \u0932\u093E\u0917\u093F, \u0915\u0943\u092A\u092F\u093E Settings > Secrets \u092E\u093E GEMINI_API_KEY \u0930\u093E\u0916\u094D\u0928\u0941\u0939\u094B\u0932\u093E\u0964`;
          }
        }
        const aiMessage = {
          id: `msg-ai-${Date.now()}`,
          sender: "Hamra Kura AI \u{1F916}",
          senderId: "openai_chatgpt_ai",
          receiverId: "you",
          avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150&h=150",
          text: aiText,
          timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          isMe: false,
          status: "seen",
          createdAtTime: Date.now()
        };
        if (!chats["openai_chatgpt_ai"]) {
          chats["openai_chatgpt_ai"] = [];
        }
        chats["openai_chatgpt_ai"].push(aiMessage);
        syncMessageToFirebase("openai_chatgpt_ai", aiMessage);
        const aiContact = registeredContacts.find((c) => c.id === "openai_chatgpt_ai");
        if (aiContact) {
          aiContact.preview = aiText.length > 50 ? aiText.substring(0, 50) + "..." : aiText;
          aiContact.unread = Math.max(0, aiContact.unread) + 1;
          syncContactToFirebase(aiContact);
        }
      } catch (err) {
        console.error("AI automated reply error:", err);
      }
    }, 1e3);
  }
  res.json({
    success: true,
    message: newMessage
  });
});
app.post("/api/messages/:channelId/:messageId/pin", (req, res) => {
  const { channelId, messageId } = req.params;
  if (!chats[channelId]) {
    return res.status(404).json({ error: "Channel not found" });
  }
  const message = chats[channelId].find((m) => m.id === messageId);
  if (!message) {
    return res.status(404).json({ error: "Message not found" });
  }
  message.isPinned = !message.isPinned;
  res.json({ success: true, isPinned: message.isPinned });
});
app.post("/api/messages/:channelId/:messageId/react", (req, res) => {
  const { channelId, messageId } = req.params;
  const { emoji } = req.body;
  if (!chats[channelId]) {
    return res.status(404).json({ error: "Channel not found" });
  }
  const message = chats[channelId].find((m) => m.id === messageId);
  if (!message) {
    return res.status(404).json({ error: "Message not found" });
  }
  if (!message.reactions) {
    message.reactions = [];
  }
  const index = message.reactions.indexOf(emoji);
  if (index > -1) {
    message.reactions.splice(index, 1);
  } else {
    message.reactions.push(emoji);
  }
  res.json({ success: true, reactions: message.reactions });
});
app.get("/api/backup", (req, res) => {
  res.json({
    success: true,
    backups: cloudBackups
  });
});
app.post("/api/backup", (req, res) => {
  const { username, fileName, fileSize, signature, keySummary } = req.body;
  if (!username || !fileName) {
    return res.status(400).json({ success: false, error: "Missing key identifier or files metadata." });
  }
  const newBackup = {
    backupId: `vault-${Math.random().toString(16).substr(2, 6)}`,
    username,
    fileName,
    fileSize: fileSize || 1024,
    timestamp: (/* @__PURE__ */ new Date()).toISOString().replace("T", " ").substring(0, 19) + " UTC",
    signature: signature || "ed25519-sig-" + Math.random().toString(36).substring(2, 10).toUpperCase(),
    keySummary: keySummary || "\u{1F511} Secondary Escrow Pair Backup File"
  };
  cloudBackups.push(newBackup);
  syncCloudBackupToFirebase(newBackup);
  systemMetrics.bytesEncrypted += newBackup.fileSize;
  res.json({
    success: true,
    backup: newBackup
  });
});
app.post("/api/chat-ai", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ success: true, answer: "Hello! Enter a question about Nexus Protocol Security. I can provide answers on Ed25519 signing key structures, end-to-end encryption specs, and real-time telemetry." });
  }
  if (!aiClient) {
    return res.json({
      success: true,
      offline: true,
      answer: `[Nexus Shield System (Offline Mode)]

Answer for: "${prompt}"

To secure your private keys off-grid:
1. Always download your Ed25519 keypair and back up using the secure cloud vaults.
2. The current active peer nodes count is ${systemMetrics.activeNodes} with a network latency of ${systemMetrics.averageLatency}ms.
3. Every packet contains zero metadata logs to remain mathematically proofed.

(For real AI feedback, please add GEMINI_API_KEY inside the Settings > Secrets panel!)`
    });
  }
  try {
    const aiResponse = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are the Nexus Shield Protocol Security Assistant, an advanced end-to-end privacy and cryptography model specialized in peer-to-peer security. Keep answers concise, extremely clear, professional, and explain cryptography terms cleanly. Highlight protocol guidelines like Ed25519 handshakes, ephemeral keys, and telemetry indicators cleanly. Mention that the server load is ${systemMetrics.systemLoad}% and active nodes is ${systemMetrics.activeNodes}.`
      }
    });
    res.json({
      success: true,
      answer: aiResponse.text
    });
  } catch (error) {
    console.error("Gemini Server Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to process security reasoning request."
    });
  }
});
app.post("/api/auth/user-login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, error: "Username and password required." });
  }
  const user = appUsers.find((u) => u.username === username);
  if (!user) {
    return res.json({ status: "needs_registration" });
  }
  if (user.password !== password) {
    return res.status(401).json({ success: false, error: "Incorrect user password." });
  }
  return res.json({ status: user.approvalStatus, user });
});
app.post("/api/auth/user-register", (req, res) => {
  const { username, password, email, reason } = req.body;
  if (!username || !password || !email || !reason) {
    return res.status(400).json({ success: false, error: "Please fill all fields, including reason for joining." });
  }
  const existing = appUsers.find((u) => u.username === username);
  if (existing) {
    return res.status(400).json({ success: false, error: "Username already taken." });
  }
  const newUser = {
    id: username.toLowerCase(),
    username,
    email,
    password,
    role: "user",
    approvalStatus: "pending",
    reason,
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuD0PwW95N1BhqUik-K3Yb2dSVZuqFGT8GAia7EBY5QjH0ywxYjp1P-czxcYShAAz0La1KXJZXLZhS_pi-NT5izxiACcfKYrTp7o0xm1QBRZloGiJc2vqGjwlAc0KTrtR68lHF3CCSCcSrLeu3vF28iRrdOR_NkboMHaxx2lax3I-oF0A889ZdDmWJCT7Ob7v2ZFMGnV0uxHJEcv-FoapGrDZt22HTfisUJB2Zj0PMPMQ71IatpaYGjZpET_Q4eL54ro-uqUxh1PgFc",
    keyPair: "0x" + Math.random().toString(16).substr(2, 20).toUpperCase() + ":0x" + Math.random().toString(16).substr(2, 24).toUpperCase()
  };
  appUsers.push(newUser);
  saveToDb();
  syncUserToFirebase(newUser);
  addAuditLog("USER_REGISTRATION", username, `New user ${username} registered and is awaiting approval.`, req.ip || "127.0.0.1");
  return res.json({ status: "pending" });
});
app.get("/api/admin/pending-users", (req, res) => {
  const pending = appUsers.filter((u) => u.approvalStatus === "pending");
  res.json({ success: true, pendingUsers: pending });
});
app.post("/api/admin/approve-user", (req, res) => {
  const { id, action } = req.body;
  const user = appUsers.find((u) => u.id === id);
  if (!user) return res.status(404).json({ success: false, error: "User not found." });
  if (action === "approve") {
    user.approvalStatus = "approved";
    syncUserToFirebase(user);
    const contactExists = registeredContacts.find((c) => c.id === user.id);
    if (!contactExists) {
      const newContact = {
        id: user.id,
        name: user.username,
        avatar: user.avatar || "",
        status: "Online",
        preview: "New to Hamra Kura.",
        unread: 0
      };
      registeredContacts.push(newContact);
      syncContactToFirebase(newContact);
    }
    addAuditLog("USER_APPROVED", adminCredentials.username, `Approved user registration for "${user.username}".`, req.ip || "127.0.0.1");
  } else if (action === "reject") {
    user.approvalStatus = "rejected";
    syncUserToFirebase(user);
    addAuditLog("USER_REJECTED", adminCredentials.username, `Rejected user registration for "${user.username}".`, req.ip || "127.0.0.1");
  }
  saveToDb();
  res.json({ success: true });
});
app.get("/api/admin/credentials/status", (req, res) => {
  res.json({
    success: true,
    isSet: adminCredentials.isSet,
    username: adminCredentials.username
  });
});
app.get("/api/admin/audit-logs", (req, res) => {
  res.json({
    success: true,
    logs: auditLogs
  });
});
app.post("/api/admin/audit-logs", (req, res) => {
  const { action, actor, details } = req.body;
  if (!action || !actor || !details) {
    return res.status(400).json({ success: false, error: "Action, actor, and details are required." });
  }
  addAuditLog(action, actor, details, req.ip || "127.0.0.1");
  res.json({ success: true, message: "Audit log entry appended." });
});
app.post("/api/admin/credentials/setup", (req, res) => {
  const { username, password, email } = req.body;
  if (!username || !password || !email) {
    return res.status(400).json({ success: false, error: "Username, email, and password are required." });
  }
  if (adminCredentials.isSet) {
    return res.status(400).json({
      success: false,
      error: "Setup already complete! Admin credentials have been configured and can only be set once."
    });
  }
  adminCredentials.username = username;
  adminCredentials.password = password;
  adminCredentials.email = email;
  adminCredentials.isSet = true;
  saveAdminCredentials();
  addAuditLog("CREDENTIALS_SETUP", username, "One-time administrative credentials setup completed successfully.", req.ip || "127.0.0.1");
  res.json({
    success: true,
    message: "Admin credentials successfully configured! You may now login securely."
  });
});
app.post("/api/admin/credentials/verify", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, error: "Username and password are required." });
  }
  if (username === adminCredentials.username && password === adminCredentials.password) {
    addAuditLog("ADMIN_LOGIN", username, "Admin authenticated session started successfully.", req.ip || "127.0.0.1");
    return res.json({ success: true, message: "Credential check passed." });
  }
  if (!adminCredentials.isSet && username === "nexus_admin" && (password === "demo-admin-secure" || password === "admin123")) {
    addAuditLog("ADMIN_LOGIN", username, "Default temporary credentials verification passed.", req.ip || "127.0.0.1");
    return res.json({ success: true, message: "Default credential check passed (credentials not finalized yet)." });
  }
  addAuditLog("SECURITY_ALERT", "anonymous", `Failed administrative authentication attempt under handle: "${username}".`, req.ip || "127.0.0.1");
  res.status(401).json({ success: false, error: "Invalid admin handle or security password." });
});
app.post("/api/admin/credentials/forgot", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, error: "Recovery email required." });
  }
  if (!adminCredentials.isSet) {
    return res.status(400).json({ success: false, error: "No credentials have been set up yet." });
  }
  if (email === adminCredentials.email) {
    addAuditLog("CREDENTIALS_RECOVERY", "system", `Password recovery initiated for admin ${adminCredentials.username}.`, req.ip || "127.0.0.1");
    return res.json({
      success: true,
      message: "Recovery successful. Your credentials have been verified.",
      recoveredUsername: adminCredentials.username,
      recoveredPassword: adminCredentials.password
    });
  }
  addAuditLog("SECURITY_ALERT", "anonymous", `Failed password recovery attempt with email: "${email}".`, req.ip || "127.0.0.1");
  res.status(401).json({ success: false, error: "Incorrect recovery email address." });
});
app.post("/api/admin/credentials/update", (req, res) => {
  const { currentPassword, newUsername, newPassword, newEmail } = req.body;
  if (!newUsername || !newPassword || !currentPassword) {
    return res.status(400).json({ success: false, error: "Current password, new username, and new password are required." });
  }
  if (currentPassword !== adminCredentials.password) {
    addAuditLog("SECURITY_ALERT", adminCredentials.username, "Credentials update attempt failed: current password incorrect.", req.ip || "127.0.0.1");
    return res.status(403).json({ success: false, error: "Incorrect current password validation." });
  }
  const oldUsername = adminCredentials.username;
  adminCredentials.username = newUsername;
  adminCredentials.password = newPassword;
  if (newEmail) adminCredentials.email = newEmail;
  adminCredentials.isSet = true;
  saveAdminCredentials();
  addAuditLog("CREDENTIALS_UPDATE", newUsername, `Administrative credential parameters updated. Handlers modified from "${oldUsername}" to "${newUsername}".`, req.ip || "127.0.0.1");
  res.json({
    success: true,
    message: "Admin credentials database successfully updated! Please keep these credentials secure."
  });
});
app.post("/api/admin/broadcast", (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ success: false, error: "Empty message payload" });
  }
  registeredContacts.forEach((contact) => {
    if (!chats[contact.id]) {
      chats[contact.id] = [];
    }
    chats[contact.id].push({
      id: `msg-broadcast-${Date.now()}-${Math.floor(Math.random() * 1e3)}`,
      sender: "System Broadcast \u{1F4E3}",
      senderId: "system_admin",
      receiverId: contact.id,
      avatar: "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=150&h=150",
      text,
      timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isMe: false,
      status: "seen",
      createdAtTime: Date.now()
    });
    contact.preview = "ALERT: " + text;
    contact.unread += 1;
  });
  systemMetrics.bytesEncrypted += text.length * 2 * registeredContacts.length;
  addAuditLog("BROADCAST_ALERT", adminCredentials.username, `Global broadcast trigger. Sent message: "${text.substring(0, 45)}${text.length > 45 ? "..." : ""}" to all sockets.`, req.ip || "127.0.0.1");
  res.json({ success: true, message: "Broadcast emitted successfully to all network endpoints." });
});
app.delete("/api/admin/wipe-system", (req, res) => {
  Object.keys(chats).forEach((k) => {
    if (k === "openai_chatgpt_ai") {
      chats[k] = [
        {
          id: "ai-welcome",
          sender: "Hamra Kura AI \u{1F916}",
          senderId: "openai_chatgpt_ai",
          receiverId: "you",
          avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150&h=150",
          text: "\u0928\u092E\u0938\u094D\u0924\u0947 \u0930 \u0938\u094D\u0935\u093E\u0917\u0924 \u091B! \u092E \u0924\u092A\u093E\u0908\u0902\u0915\u094B '\u0939\u093E\u092E\u094D\u0930\u093E \u0915\u0941\u0930\u093E' ChatGPT \u090F\u0906\u0908 \u0938\u0939\u093E\u092F\u0915 (Gemini Engine) \u0939\u0941\u0901\u0964 \u092E \u092F\u0939\u093E\u0901 \u0924\u092A\u093E\u0908\u0902\u0938\u0901\u0917 \u0928\u0947\u092A\u093E\u0932\u0940 \u0935\u093E \u0905\u0919\u094D\u0917\u094D\u0930\u0947\u091C\u0940\u092E\u093E \u0915\u0941\u0930\u093E\u0915\u093E\u0928\u0940 \u0917\u0930\u094D\u0928 \u0924\u092F\u093E\u0930 \u091B\u0941\u0964 \u092E\u0932\u093E\u0908 \u091C\u0947 \u092A\u0928\u093F \u0938\u094B\u0927\u094D\u0928\u0941\u0939\u094B\u0938\u094D!\n\nNamaste! I am your AI companion powered by Gemini. Ask me about our app, translation, coding, or anything you like!",
          timestamp: "11:00 AM",
          isMe: false,
          status: "seen",
          createdAtTime: Date.now() - 6e4
        }
      ];
    } else {
      chats[k] = [];
    }
  });
  registeredContacts.forEach((c) => {
    if (c.id === "openai_chatgpt_ai") {
      c.preview = "Namaste! Speak with our advanced ChatGPT/Gemini AI.";
      c.unread = 0;
      c.status = "Online AI Companion";
    } else {
      c.preview = "System connection refreshed.";
      c.unread = 0;
      if (c.status === "Banned / Suspended") {
        c.status = "Online";
      }
    }
  });
  systemMetrics.bytesEncrypted = 1024;
  addAuditLog("SYSTEM_RESET", adminCredentials.username, "Master database clean wipe executed. All peer chats and status locks restored to default.", req.ip || "127.0.0.1");
  res.json({ success: true, message: "Decentralized server database cleanly wiped." });
});
app.post("/api/admin/toggle-ban/:contactId", (req, res) => {
  const { contactId } = req.params;
  const contact = registeredContacts.find((c) => c.id === contactId);
  if (contact) {
    if (contact.status === "Banned / Suspended") {
      contact.status = contactId === "openai_chatgpt_ai" ? "Online AI Companion" : "Online";
    } else {
      contact.status = "Banned / Suspended";
    }
    addAuditLog(
      contact.status === "Banned / Suspended" ? "PEER_SUSPEND" : "PEER_RESTORE",
      adminCredentials.username,
      `${contact.status === "Banned / Suspended" ? "Suspended" : "Restored"} state permissions for node "${contact.name}" (${contactId}).`,
      req.ip || "127.0.0.1"
    );
    res.json({ success: true, contact });
  } else {
    res.status(404).json({ success: false, error: "Node/peer target not in database." });
  }
});
app.delete("/api/admin/delete-user/:contactId", (req, res) => {
  const { contactId } = req.params;
  const index = registeredContacts.findIndex((c) => c.id === contactId);
  if (index !== -1) {
    const contact = registeredContacts[index];
    registeredContacts.splice(index, 1);
    delete chats[contactId];
    const sugIndex = friendSuggestions.findIndex((s) => s.id === contactId);
    if (sugIndex !== -1) friendSuggestions.splice(sugIndex, 1);
    addAuditLog(
      "PEER_SUSPEND",
      adminCredentials.username,
      `Completely removed node "${contact.name}" (${contactId}) from system infrastructure.`,
      req.ip || "127.0.0.1"
    );
    res.json({ success: true, message: "User deleted successfully." });
  } else {
    res.status(404).json({ success: false, error: "Node/peer target not in database." });
  }
});
app.get("/api/firebase-status", (req, res) => {
  const { isFirebaseConnected: isFirebaseConnected2 } = initFirebase();
  res.json({
    connected: isFirebaseConnected2,
    projectId: process.env.FIREBASE_PROJECT_ID || "Local Fallback Mode"
  });
});
app.get("/api/docs", (req, res) => {
  res.json({
    appName: "Nexus Cryptographic Messaging Platform",
    version: "2.0.4",
    protocolSchema: "Peer-to-Peer Encrypted Zero-Logging System",
    endpoints: {
      getMetrics: {
        method: "GET",
        path: "/api/metrics",
        description: "Fetch live system load, decentralized active node counts, and telemetry. Updates at 2s frequency.",
        sampleResponse: {
          success: true,
          metrics: {
            activeNodes: 412,
            systemLoad: 12.4,
            decryptionThroughput: 154.2,
            averageLatency: 23,
            integrityScore: 100,
            bytesEncrypted: 15192131
          }
        }
      },
      getMessages: {
        method: "GET",
        path: "/api/messages/:channelId",
        description: "Retrieve complete off-grid synchronized messaging cache corresponding to the verified peer handshake.",
        parameters: {
          channelId: "Target contact or channel token tag (e.g. alex_nexus, elena_vance)."
        }
      },
      postMessage: {
        method: "POST",
        path: "/api/messages/:channelId",
        description: "Pushes decrypted secure socket package into the platform synchronous pipeline.",
        requestBody: {
          text: "String message body",
          image: "Optional base64 payload or public hotlink",
          sender: "Client human name alias",
          senderId: "Peer verification token id (e.g. 'you' or custom handle)"
        }
      },
      getBackups: {
        method: "GET",
        path: "/api/backup",
        description: "List uploaded cryptographic vault escape packets in secure storage sandbox."
      },
      postBackup: {
        method: "POST",
        path: "/api/backup",
        description: "Commits a encrypted key escrow file stream to cloud container index.",
        requestBody: {
          username: "Claimed handle matching original keypair author",
          fileName: "File name string (.vault form recommended)",
          fileSize: "Integer bytes size",
          signature: "Signature verify hash verification header"
        }
      },
      chatAI: {
        method: "POST",
        path: "/api/chat-ai",
        description: "Consult offline secure AI validator or real-time server-side Gemini threat investigator.",
        requestBody: {
          prompt: "The threat analysis or cryptography query"
        }
      }
    }
  });
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Nexus E2EE Server active on: http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
