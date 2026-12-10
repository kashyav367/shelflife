import ApiError from "../../common/utils/api-error.js";
import houseHoldModel from "./households-model.js";
import userModel from "../auth/auth-model.js";

const createHouseHold = async (req) => {
  const householdName = req.body.householdName;
  const inviteCode = req.body.inviteCode;
  const createdBy = req.userId;

  const inviteCodeExists = await houseHoldModel.findOne({
    inviteCode,
  });

  if (inviteCodeExists) {
    throw ApiError.badRequest("Invite code already exists");
  }

  const members = [req.userId];

  const newHouseHold = await houseHoldModel.create({
    householdName,
    inviteCode,
    members,
    createdBy,
  });

  await userModel.findByIdAndUpdate(createdBy, {
    householdId: newHouseHold._id,
  });

  return {
    householdId: newHouseHold._id,
    name: newHouseHold.householdName,
    members: newHouseHold.members,
    inviteCode: newHouseHold.inviteCode,
  };
};

const joinHouseHold = async (req) => {
  const { inviteCode } = req.body;

  const houseHoldExists = await houseHoldModel.findOne({
    inviteCode,
  });

  if (!houseHoldExists) {
    throw ApiError.badRequest("Invalid Invite Code");
  }

  const newMember = req.userId;

  const memberExists = houseHoldExists?.members?.includes(newMember);

  if (memberExists) {
    throw ApiError.badRequest("Member already exists in household");
  }

  houseHoldExists.members.push(newMember);

  await houseHoldExists.save();

  // UPDATE USER
  await userModel.findByIdAndUpdate(newMember, {
    householdId: houseHoldExists._id,
  });

  return {
    householdId: houseHoldExists._id,
    name: houseHoldExists.name,
    members: houseHoldExists.members,
  };
};

const getAllMembers = async(req) => {
   const houseHoldId = req.params.id;

   const houseHoldExists = await houseHoldModel
   .findById(houseHoldId)
   .populate('members', 'name email');

   if(!houseHoldExists){
    throw ApiError.notFound("Household not found")
   }
   return houseHoldExists.members;
}

const leaveHouseHold = async (req) => {
  const houseHoldId = req.params.id;
  const userId = req.userId;

  const houseHold = await houseHoldModel.findById(houseHoldId);

  if(!houseHold){
    throw ApiError.notFound("HouseHold not found");
  }

  const isMember = houseHold.members.some(
    (member) => member.toString() === userId
  );

  if(isMember){
    throw ApiError.badRequest("User is not a member of this household");
  }

  houseHold.members = houseHold.members.filter(
    (member) => member.toString() !== userId
  );

  //If creator/admin leaves
  if(houseHold.createdBy.toString() === userId){
    if(houseHold.members.length === 0){
      await houseHold.deleteOne();
      return { message: "HouseHold deleted as no members left"}
    }else{
      houseHold.createdBy = houseHold.members[0];
    }
  }
  await houseHold.save();

  return {
    householdId: houseHold._id,
    members: houseHold.members
  }
}

export {
  createHouseHold, joinHouseHold, getAllMembers
};

