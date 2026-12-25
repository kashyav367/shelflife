import ApiError from "../../common/utils/api-error";
import houseHoldModel from "./households-model";

const houseHoldMiddleware = async (req,res,next) => {
    try{
      const userId = req.userId

      const houseHoldExists  = await houseHoldModel.findOne({
        members: userId,
      });

      if(!houseHoldExists){
        throw ApiError.notFound("HouseHold Not found")
      }

      req.householdId = houseHoldExists._id.toString()
      
      next()
    }catch(error){
        next(error)
    }
} ;

export default houseHoldMiddleware