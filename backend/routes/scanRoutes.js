const { Router } = require("express");
const { predict } = require("../controllers/scanController");

const router = Router();

router.post("/predict", predict);

module.exports = router;
