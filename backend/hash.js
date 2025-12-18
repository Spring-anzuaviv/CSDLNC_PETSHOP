// hash.js đổi mật khẩu bình thường thành hash
import bcrypt from "bcrypt";

async function hashPassword() {
  const hash = await bcrypt.hash("123456", 10);
  console.log("Hash:", hash);
}

hashPassword();
