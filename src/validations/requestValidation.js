function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseNonNegativeNumber(value) {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && value.trim() === "")
  ) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function validateDocumentId(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= 1500 &&
    !value.includes("/")
  );
}

function validateDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateFoodPayload(body) {
  if (!isObject(body)) {
    return { error: "Body request harus berupa object JSON" };
  }

  const nama_makanan =
    typeof body.nama_makanan === "string" ? body.nama_makanan.trim() : "";
  if (!nama_makanan || nama_makanan.length > 120) {
    return { error: "nama_makanan wajib diisi (maksimal 120 karakter)" };
  }

  const fields = ["kalori", "protein", "karbohidrat", "lemak"];
  const values = {};
  for (const field of fields) {
    if (field === "kalori" || body[field] !== undefined) {
      const parsed = parseNonNegativeNumber(body[field]);
      if (parsed === null) {
        return { error: `${field} harus berupa angka nol atau lebih` };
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
      porsi.trim().length > 80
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

function validatePortion(value) {
  if (typeof value !== "number" && typeof value !== "string") {
    return null;
  }
  if (typeof value === "string" && value.trim() === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

module.exports = {
  isObject,
  parseNonNegativeNumber,
  validateDate,
  validateDocumentId,
  validateFoodPayload,
  validatePortion,
};
