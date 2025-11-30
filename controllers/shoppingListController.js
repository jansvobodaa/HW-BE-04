const mongoose = require("mongoose");
const ShoppingList = require("../models/shoppingList");
const { v4: uuidv4 } = require("uuid");
const { getUserProfile, profiles } = require("../middleware/auth");

// CREATE
async function createShoppingList(req, res) {
  try {
    if (!req.body.name || typeof req.body.name !== "string") {
      return res.status(400).json({ error: "Name is mandatory string" });
    }

    const newList = new ShoppingList({
      awid: "app001",
      id: uuidv4(),
      name: req.body.name,
      state: "active",
      ownerUuIdentity: req.userId,
      members: [],
      items: []
    });

    await newList.save();
    return res.status(201).json(newList);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// DELETE
async function deleteShoppingList(req, res) {
  try {
    const list = await ShoppingList.findOne({ id: req.params.id });
    if (!list) return res.status(404).json({ error: "List not found" });

    const profile = getUserProfile(req.userId, list);
    if (profile !== profiles.OWNER) {
      return res.status(403).json({ error: "Forbidden" });
    }

    await ShoppingList.deleteOne({ id: req.params.id });
    return res.json({ ...list.toObject(), state: "deleted" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// RENAME
async function renameShoppingList(req, res) {
  try {
    if (!req.body.name || typeof req.body.name !== "string") {
      return res.status(400).json({ error: "Name is mandatory string" });
    }

    const list = await ShoppingList.findOne({ id: req.params.id });
    if (!list) return res.status(404).json({ error: "List not found" });

    const profile = getUserProfile(req.userId, list);
    if (profile !== profiles.OWNER) {
      return res.status(403).json({ error: "Forbidden" });
    }

    list.name = req.body.name;
    await list.save();
    return res.json(list);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// ARCHIVE
async function archiveShoppingList(req, res) {
  try {
    const list = await ShoppingList.findOne({ id: req.params.id });
    if (!list) return res.status(404).json({ error: "List not found" });

    const profile = getUserProfile(req.userId, list);
    if (profile !== profiles.OWNER) {
      return res.status(403).json({ error: "Forbidden" });
    }

    list.state = "archived";
    await list.save();
    return res.json(list);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// ADD MEMBER
async function addMemberToList(req, res) {
  try {
    const list = await ShoppingList.findOne({ id: req.params.id });
    if (!list) return res.status(404).json({ error: "List not found" });

    const profile = getUserProfile(req.userId, list);
    if (profile !== profiles.OWNER) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const userId = req.body.userId;
    if (!userId || typeof userId !== "string") {
      return res.status(400).json({ error: "userId is required string" });
    }

    if (!list.members.includes(userId)) {
      list.members.push(userId);
      await list.save();
    }

    return res.json(list);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// REMOVE MEMBER
async function removeMember(req, res) {
  try {
    const list = await ShoppingList.findOne({ id: req.params.id });
    if (!list) return res.status(404).json({ error: "List not found" });

    const profile = getUserProfile(req.userId, list);
    if (profile !== profiles.OWNER) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const userId = req.params.userId;
    if (!userId) {
      return res.status(400).json({ error: "userId is required in URL" });
    }

    list.members = list.members.filter(m => m !== userId);
    await list.save();
    return res.json(list);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// LEAVE LIST
async function leaveShoppingList(req, res) {
  try {
    const list = await ShoppingList.findOne({ id: req.params.id });
    if (!list) return res.status(404).json({ error: "List not found" });

    if (!list.members.includes(req.userId)) {
      return res
        .status(403)
        .json({ error: "User is not a member of this list" });
    }

    list.members = list.members.filter(m => m !== req.userId);
    await list.save();
    return res.json(list);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// ADD ITEM
async function addItem(req, res) {
  try {
    if (!req.body.name || typeof req.body.name !== "string") {
      return res.status(400).json({ error: "Item name is mandatory string" });
    }

    const list = await ShoppingList.findOne({ id: req.params.id });
    if (!list) return res.status(404).json({ error: "List not found" });

    const profile = getUserProfile(req.userId, list);
    if (![profiles.OWNER, profiles.MEMBER].includes(profile)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const item = {
      id: uuidv4(),
      name: req.body.name,
      bought: false
    };

    list.items.push(item);
    await list.save();
    return res.json(list);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// REMOVE ITEM
async function removeItem(req, res) {
  try {
    const { itemId } = req.body;
    if (!itemId || typeof itemId !== "string") {
      return res.status(400).json({ error: "itemId is required string" });
    }

    const list = await ShoppingList.findOne({ id: req.params.id });
    if (!list) return res.status(404).json({ error: "List not found" });

    const profile = getUserProfile(req.userId, list);
    if (![profiles.OWNER, profiles.MEMBER].includes(profile)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const itemExists = list.items.find(i => i.id === itemId);
    if (!itemExists) {
      return res.status(404).json({ error: "Item not found" });
    }

    list.items = list.items.filter(i => i.id !== itemId);
    await list.save();
    return res.json(list);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// MARK ITEM AS BOUGHT / UNBOUGHT
async function markItemAsBought(req, res) {
  try {
    if (typeof req.body.bought !== "boolean") {
      return res.status(400).json({ error: "Bought must be boolean" });
    }

    const list = await ShoppingList.findOne({ id: req.params.id });
    if (!list) return res.status(404).json({ error: "List not found" });

    const profile = getUserProfile(req.userId, list);
    if (![profiles.OWNER, profiles.MEMBER].includes(profile)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const item = list.items.find(i => i.id === req.params.itemId);
    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }

    item.bought = req.body.bought;
    await list.save();
    return res.json(list);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// GET ACTIVE LISTS
async function getShoppingLists(req, res) {
  try {
    const lists = await ShoppingList.find({ state: "active" });
    return res.json(lists);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// GET DETAILS BY ID
async function getShoppingListDetails(req, res) {
  try {
    const list = await ShoppingList.findOne({ id: req.params.id });
    if (!list) {
      return res.status(404).json({ error: "List not found" });
    }
    return res.json(list);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// GET ARCHIVED LISTS
async function getArchivedShoppingLists(req, res) {
  try {
    const lists = await ShoppingList.find({ state: "archived" });
    return res.json(lists);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

module.exports = {
  createShoppingList,
  deleteShoppingList,
  renameShoppingList,
  archiveShoppingList,
  addMemberToList,
  removeMember,
  leaveShoppingList,
  addItem,
  removeItem,
  markItemAsBought,
  getShoppingLists,
  getShoppingListDetails,
  getArchivedShoppingLists
};
