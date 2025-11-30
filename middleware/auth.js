const profiles = {
  OWNER: "OWNER",
  MEMBER: "MEMBER",
  USER: "USER"
};

const TEST_MODE = process.env.NODE_ENV === 'test' || process.env.TEST_MODE === 'true';

if (TEST_MODE) {
  console.log('TEST MODE  - auth disabled!');
}

function getUserProfile(userId, list) {
  if (list.ownerUuIdentity === userId) return profiles.OWNER;
  if (list.members?.includes(userId)) return profiles.MEMBER;
  return profiles.USER;
}

function authorize(requiredProfiles) {
  return (req, res, next) => {
    if (TEST_MODE) {
      req.userId = "test-user-123";
      console.log('--FAKE userId set');
      return next();
    }

    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    req.userId = userId;
    next();
  };
}

module.exports = { authorize, profiles, getUserProfile };
