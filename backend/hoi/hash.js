// hash.js đổi mật khẩu bình thường thành hash
const bcrypt = require("bcrypt");

async function hashPassword() {
  const hash = await bcrypt.hash("matkhau123", 10);
  console.log("Hash:", hash);
}

hashPassword();
