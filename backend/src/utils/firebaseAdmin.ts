import admin from "firebase-admin";
import serviceAccount from "../config/serviceAccountKey.json" with { type: "json" };

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
});

export default admin;