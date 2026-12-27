import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import userModel from "./auth-model.js";
import ApiError from "../../common/utils/api-error.js";

import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
} from "../../common/utils/jwt-utils.js";

// SIGNUP
const register = async ({
    firstName,
    lastName,
    username,
    email,
    phoneNumber,
    password
}) => {

    if (
        !firstName?.trim() ||
        !lastName?.trim() ||
        !username?.trim() ||
        !email?.trim() ||
        !phoneNumber?.trim() ||
        !password
    ) {
        throw ApiError.badRequest("All fields are required");
    }

    firstName = firstName.trim();
    lastName = lastName.trim();
    username = username.trim().toLowerCase();
    email = email.trim().toLowerCase();
    phoneNumber = phoneNumber.trim();

    if (password.length < 8) {
        throw ApiError.badRequest(
            "Password must be at least 8 characters"
        );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await userModel.create({
        firstName,
        lastName,
        username,
        email,
        phoneNumber,
        password: hashedPassword
    });

// console.log("Registered email:", newUser.email);
// console.log("Registered user ID:", newUser._id);

    return {
        userId: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        username: newUser.username,
        email: newUser.email,
        phoneNumber: newUser.phoneNumber
    };
};

// LOGIN
const login = async ({ email, password }) => {

    console.log("Email received:", email);
    console.log("Password received:", !!password);

    if (!email?.trim() || !password) {
        throw ApiError.badRequest(
            "Email and password are required"
        );
    }

    email = email.trim().toLowerCase();

    const userExist = await userModel.findOne({ email });

    // console.log("User found:", !!userExist);

    if (!userExist) {
        throw ApiError.forbidden(
            "Invalid email or password"
        );
    }

    // console.log("Password hash exists:", !!userExist.password);

    const correctPassword = await bcrypt.compare(
        password,
        userExist.password
    );

    // console.log("Password matched:", correctPassword);

    if (!correctPassword) {
        throw ApiError.forbidden(
            "Invalid email or password"
        );
    }

    // Generate Access Token
const accessToken = generateAccessToken({
    userId: userExist._id
});

// Generate Refresh Token
const refreshToken = generateRefreshToken({
    userId: userExist._id
});

// Return data to controller
return {
    accessToken,
    refreshToken,
    user: {
        userId: userExist._id,
        firstName: userExist.firstName,
        lastName: userExist.lastName,
        username: userExist.username,
        email: userExist.email,
        phoneNumber: userExist.phoneNumber
    }
  };
};

// REFRESH TOKEN
const refresh = async (token) => {

    if (!token) {
        throw ApiError.unauthorized(
            "Refresh token missing"
        );
    }

    const decoded = verifyRefreshToken(token);

    const userExists = await userModel.findOne({
        _id: decoded.userId
    });

    if (!userExists) {
        throw ApiError.notFound("User not found");
    }

    const accessToken = generateAccessToken({
        userId: userExists._id
    });

    return { accessToken };
};

// GET ME
const getMe = async (userId) => {

    if (!userId) {
        throw ApiError.notFound("User not found");
    }

    const userExist = await userModel.findById(userId);

    if (!userExist) {
        throw ApiError.notFound("User not found");
    }

    return {
        user: {
            userId: userExist._id,
            firstName: userExist.firstName,
            lastName: userExist.lastName,
            username: userExist.username,
            email: userExist.email,
            phoneNumber: userExist.phoneNumber
        }
    };
};

export {
    register,
    login,
    refresh,
    getMe
};