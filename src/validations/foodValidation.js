const {
  isObject,
  parseNonNegativeNumber,
} = require("./requestValidation");

function characterCount(value) {
  return Array.from(value).length;
}

function validateFoodPayload(body) {
  if (!isObject(body)) {
    return { error: "Body request harus berupa object JSON" };
  }

  const nama_makanan =
    typeof body.nama_makanan === "string" ? body.nama_makanan.trim() : "";
  if (!nama_makanan || characterCount(nama_makanan) > 120) {
    return { error: "nama_makanan wajib diisi (maksimal 120 karakter)" };
  }

  const fields = ["kalori", "protein", "karbohidrat", "lemak"];
  const values = {};
  for (const field of fields) {
    if (field === "kalori" || body[field] !== undefined) {
      const parsed = parseNonNegativeNumber(body[field]);
      if (parsed === null) {
        return {
          error: `${field} harus berupa angka nol atau lebih dan aman diproses`,
        };
      }
      values[field] = parsed;
    } else {
      values[field] = 0;
    }
  }

  let porsi = body.porsi;
  if (porsi !== undefined) {
    if (
      typeof porsi !== "string" ||
      !porsi.trim() ||
      characterCount(porsi.trim()) > 80
    ) {
      return { error: "porsi harus berupa teks 1 sampai 80 karakter" };
    }
    porsi = porsi.trim();
  }

  return {
    data: {
      nama_makanan,
      ...values,
      ...(porsi === undefined ? {} : { porsi }),
    },
  };
}

module.exports = {
  validateFoodPayload,
};
