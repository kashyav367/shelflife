
import ApiResponse from "../../common/utils/api-response.js";
import * as houseHoldService from "./households-service.js";

const createHouseHold = async (req, res, next) => {
  try {
    const data = await houseHoldService.createHouseHold(req);

    ApiResponse.ok(
      res,
      "Household Created Successfully",
      data
    );
  } catch (err) {
    next(err);
  }
};

const joinHouseHold = async (req,res,next) => {
  try{
    const data = await houseHoldService.joinHouseHold(req);
    ApiResponse.ok(res, "Household Joined Successfully", data);
  }
  catch(err){
    next(err);
  }
}

const getAllMembers = async(req,res,next) => {
  try{
    const data = await houseHoldService.getAllMembers(req)
    ApiResponse.ok(res, "All Members", data);
  }
  catch(err){
    console.log(err)
  }
}

const leaveHouseHold = async(req,res,next) => {
  try{
    const data = await houseHoldService.leaveHouseHold(req)
    ApiResponse.ok(res,"Left HouseHold Successfully", data);
  }
  catch(err){
    console.log(err)
  }
}
export { createHouseHold , joinHouseHold, getAllMembers, leaveHouseHold};