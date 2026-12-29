const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateDate,
  validateDocumentId,
  validatePortion,
} = require("../src/validations/requestValidation");
const { validateFoodPayload } = require("../src/validations/foodValidation");

test("validates food payload and applies optional nutrient defaults", () => {
  assert.deepEqual(
    validateFoodPayload({ nama_makanan: " Nasi ", kalori: "120" }),
    {
      data: {
        nama_makanan: "Nasi",
        kalori: 120,
        protein: 0,
        karbohidrat: 0,
        lemak: 0,
      },
    }
  );
});

test("rejects invalid food values rather than coercing empty strings", () => {
  assert.match(
    validateFoodPayload({ nama_makanan: "Nasi", kalori: "" }).error,
    /kalori/
  );
  assert.match(
    validateFoodPayload({
      nama_makanan: "Nasi",
      kalori: 100,
      protein: -1,
    }).error,
    /protein/
  );
  assert.match(
    validateFoodPayload({ nama_makanan: "Nasi", kalori: "0x10" }).error,
    /kalori/
  );
  assert.match(
    validateFoodPayload({
      nama_makanan: "Nasi",
      kalori: Number.MAX_SAFE_INTEGER + 2,
    }).error,
    /kalori/
  );
});

test("counts food labels by Unicode characters", () => {
  assert.equal(
    validateFoodPayload({
      nama_makanan: "🍎".repeat(120),
      kalori: 1,
    }).error,
    undefined
  );
  assert.match(
    validateFoodPayload({
      nama_makanan: "🍎".repeat(121),
      kalori: 1,
    }).error,
    /nama_makanan/
  );
});

test("validates real calendar dates and Firestore document IDs", () => {
  assert.equal(validateDate("2024-02-29"), true);
  assert.equal(validateDate("2025-02-29"), false);
  assert.equal(validateDate("2025-2-09"), false);
  assert.equal(validateDocumentId("food-123"), true);
  assert.equal(validateDocumentId("invalid/id"), false);
});

test("accepts only positive finite portion amounts", () => {
  assert.equal(validatePortion("1.5"), 1.5);
  assert.equal(validatePortion(""), null);
  assert.equal(validatePortion(0), null);
  assert.equal(validatePortion(Infinity), null);
});
