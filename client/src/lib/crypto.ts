/**
 * Client-side cryptography utilities using Web Crypto API.
 * Uses AES-GCM for encryption and PBKDF2 for key derivation.
 */

// Constants
const SALT_LENGTH = 16; // 16 bytes
const IV_LENGTH = 12;   // 12 bytes
const ITERATIONS = 100000;
const KEY_LENGTH = 256; // 256 bits

// Concatenate buffers helper - safely handle Uint8Arrays
function concatBuffers(...buffers: ArrayBuffer[]): ArrayBuffer {
  const totalLen = buffers.reduce((acc, b) => acc + b.byteLength, 0);
  const result = new Uint8Array(totalLen);
  let offset = 0;
  for (const buffer of buffers) {
    result.set(new Uint8Array(buffer), offset);
    offset += buffer.byteLength;
  }
  return result.buffer;
}

// Derive key from password and salt
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );

  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: KEY_LENGTH },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptFile(file: File, password: string): Promise<Blob> {
  const salt = window.crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const iv = window.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  
  const key = await deriveKey(password, salt);
  
  const fileData = await file.arrayBuffer();
  
  const encryptedContent = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    fileData
  );
  
  // Format: Salt + IV + Encrypted Data
  // Note: We use .slice().buffer to ensure we get exactly the bytes we want if the view is shifted
  const finalBuffer = concatBuffers(
    salt.slice().buffer, 
    iv.slice().buffer, 
    encryptedContent
  );
  
  return new Blob([finalBuffer], { type: "application/octet-stream" });
}

export async function decryptFile(file: File, password: string): Promise<Blob> {
  const fileData = await file.arrayBuffer();
  const dataView = new Uint8Array(fileData);
  
  if (dataView.length < SALT_LENGTH + IV_LENGTH) {
    throw new Error("File is too small to be a valid encrypted file.");
  }

  // Extract Salt and IV
  const salt = dataView.slice(0, SALT_LENGTH);
  const iv = dataView.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const encryptedContent = dataView.slice(SALT_LENGTH + IV_LENGTH);
  
  const key = await deriveKey(password, salt);
  
  try {
    const decryptedContent = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      encryptedContent
    );
    
    return new Blob([decryptedContent]);
  } catch (error) {
    console.error("Decryption error:", error);
    throw new Error("Decryption failed. Incorrect password or corrupted file.");
  }
}
