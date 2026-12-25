import { Router } from "express";
import authMiddleware from "../auth/auth-middleware.js"
import * as controller from "./items-controller.js"
import houseHoldMiddleware from "../households/households-middleware.js";

const router = Router()

router.post("/", authMiddleware, houseHoldMiddleware, controller.createItem)
router.get("/", authMiddleware, houseHoldMiddleware, controller.getItems);
router.put("/:itemId", authMiddleware, houseHoldMiddleware, controlller.updateItem)
router.delete("/:itemid",authMiddleware,houseHoldMiddleware,controller.deleteItem)


export default router