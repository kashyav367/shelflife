import ApiResponse from "../../common/utils/api-response";
import * as itemService from "./items-service.js"

const createItem = async(req,res,next) => {
    try{
     const data = await itemService.createItem(req)
     ApiResponse.ok(res, "Item created Successfully", data)
    }
    catch(err){
        next(err)
    }
}

const getItem = async(req,res,next) => {
    try{
       const data = await itemService.getItem(req)
       ApiResponse.ok(res, "Items fetched successfully", data)
    }
    catch(err){
        next(err)
    }
}

const updateItem = async(req,res,next) => {
    try{
       const data = await itemService.updateItem(req)
       ApiResponse.ok(res, "Items updated successfully", data)
    }
    catch(err){
        next(err)
    }
}

const deleteItem = async(req,res,next) => {
    try{
      const data = await itemService.deleteItem(req)
      ApiResponse.ok(res,"items Deleted successfully", data);
    }
    catch{
        next(err)
    }
}

export { createItem, getItem, updateItem, deleteItem};