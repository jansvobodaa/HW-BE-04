const express = require("express");
const router = express.Router();
const shoppingListController = require("../controllers/shoppingListController");
const { authorize, profiles } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { createShoppingListSchema } = require("../schemas");

// createShoppingList - user
router.post("/create",authorize([profiles.USER]),validate(createShoppingListSchema),shoppingListController.createShoppingList
);
// getShoppingLists - user
router.get("/shoppingLists",  authorize([profiles.OWNER, profiles.MEMBER]), shoppingListController.getShoppingLists);
// getArchivedShoppingLists - user
router.get("/archived", authorize([profiles.OWNER, profiles.MEMBER,profiles.USER]), shoppingListController.getArchivedShoppingLists);

// deleteShoppingList - owner only
router.delete("/:id", authorize([profiles.OWNER]), shoppingListController.deleteShoppingList);

// renameShoppingList - owner only
router.patch("/:id", authorize([profiles.OWNER]), shoppingListController.renameShoppingList);

// archiveShoppingList - owner only
router.patch("/:id/archive", authorize([profiles.OWNER]), shoppingListController.archiveShoppingList);

// removeMember - owner only
router.delete("/:id/members/:userID", authorize([profiles.OWNER]), shoppingListController.removeMember);

// addMemberToList - owner only
router.post("/:id/members", authorize([profiles.OWNER]), shoppingListController.addMemberToList);

// addItem - member only
router.post("/:id/items", authorize([profiles.MEMBER]), shoppingListController.addItem);

// removeItem - member only
router.delete("/:id/items", authorize([profiles.MEMBER]), shoppingListController.removeItem);

// leaveShoppingList - member only
router.delete("/:id/members/me", authorize([profiles.MEMBER]), shoppingListController.leaveShoppingList);

// markItemAsBought - owner and member
router.patch("/:id/items/:itemID", authorize([profiles.OWNER, profiles.MEMBER]), shoppingListController.markItemAsBought);

// getShoppingListDetails - user
router.get("/:id", authorize([profiles.USER]), shoppingListController.getShoppingListDetails);

module.exports = router;
