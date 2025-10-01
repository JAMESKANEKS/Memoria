import { auth, db } from "./firebase"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from "firebase/auth"
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore"

// ==============================
// SIGN UP
// ==============================
export async function signup({
  email,
  password,
  firstName,
  lastName,
  schoolId,
  role,
}: {
  email: string
  password: string
  firstName: string
  lastName: string
  schoolId: string
  role: string
}) {
  try {
    // Create account
    const userCred = await createUserWithEmailAndPassword(auth, email, password)

    // Update displayName in Firebase Auth
    await updateProfile(userCred.user, {
      displayName: `${firstName} ${lastName}`,
    })

    // Save additional user data in Firestore
    await setDoc(doc(db, "users", userCred.user.uid), {
      uid: userCred.user.uid,
      email,
      firstName,
      lastName,
      schoolId,
      role,
      createdAt: serverTimestamp(),
    })

    return { success: true, user: userCred.user }
  } catch (error: any) {
    console.error("Firebase signup error:", error)
    return { success: false, message: error.message }
  }
}

// ==============================
// LOGIN
// ==============================
export async function login(email: string, password: string) {
  try {
    const userCred = await signInWithEmailAndPassword(auth, email, password)

    // Optionally fetch user profile from Firestore
    const docRef = doc(db, "users", userCred.user.uid)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return { success: true, user: { ...userCred.user, profile: docSnap.data() } }
    } else {
      return { success: true, user: userCred.user }
    }
  } catch (error: any) {
    console.error("Firebase login error:", error)
    return { success: false, message: error.message }
  }
}

// ==============================
// LOGOUT
// ==============================
export async function logout() {
  try {
    await signOut(auth)
    return { success: true }
  } catch (error: any) {
    console.error("Firebase logout error:", error)
    return { success: false, message: error.message }
  }
}

// ==============================
// FETCH USER PROFILE
// ==============================
export async function getUserProfile(uid: string) {
  try {
    const docRef = doc(db, "users", uid)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return { success: true, profile: docSnap.data() }
    } else {
      return { success: false, message: "User profile not found" }
    }
  } catch (error: any) {
    console.error("Firebase getUserProfile error:", error)
    return { success: false, message: error.message }
  }
}
