const {
  isObject,
  validateDate,
  validateDocumentId,
  validatePortion,
} = require("./requestValidation");

function validateHistoryPayload(body, defaultDate) {
  if (!isObject(body)) {
    return { error: "Body request harus berupa object JSON" };
  }

  const makanan_id = body.makanan_id;
  if (!validateDocumentId(makanan_id)) {
    return { error: "makanan_id tidak valid" };
  }

  const jumlah = body.jumlah_porsi ?? body.jumlah ?? 1;
  const jumlahPorsi = validatePortion(jumlah);
  if (jumlahPorsi === null) {
    return {
      error: "jumlah_porsi harus berupa angka positif yang aman diproses",
    };
  }

  const tanggal = body.tanggal ?? defaultDate;
  if (!validateDate(tanggal)) {
    return {
      error: "tanggal harus menggunakan format YYYY-MM-DD yang valid",
    };
  }

  return {
    data: {
      makanan_id,
      jumlah: jumlahPorsi,
      tanggal,
    },
  };
}

module.exports = {
  validateHistoryPayload,
};
