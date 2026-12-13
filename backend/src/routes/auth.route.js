
import express from "express";
import {
  loginLogic,
  loginPartnerLogic,
  logoutLogic,
  registerLogic,
  registerPartnerLogic,
} from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/register", registerLogic);
router.post("/login", loginLogic);
router.post("/register/partner", registerPartnerLogic);
router.post("/login/partner", loginPartnerLogic);
router.post("/logout", logoutLogic);

export default router;
