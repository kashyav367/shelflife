import ApiResponse from "../../common/utils/api-response.js";
import * as authService from "./auth-service.js";


// REGISTER
const register = async (req, res, next) => {
    try {
        const user = await authService.register(req.body);

        ApiResponse.ok(
            res,
            "User Created Successfully",
            user
        );
    } catch (error) {
        next(error);
    }
};

// LOGIN
const login = async (req, res, next) => {
    try {
        console.log("Login request received:", {
            email: req.body.email,
            hasPassword: !!req.body.password
        });
        const { accessToken, refreshToken, user } =
            await authService.login(req.body);

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        ApiResponse.ok(
            res,
            "Login Successful",
            { accessToken, user }
        );
    } catch (error) {
        next(error);
    }
};

// REFRESH TOKEN
const refresh = async (req, res, next) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (!refreshToken) {
            return next(ApiError.unauthorized("Refresh token missing"));
        }

        const { accessToken } = await authService.refresh(refreshToken);

        ApiResponse.ok(res, "Token refreshed successfully", {
            accessToken,
        });
    } catch (error) {
        next(error);
    }
};

// GET ME
const getMe = async (req, res, next) => {
    try {
        const userId = req.userId;

        console.log("userId", userId);

        const { user } = await authService.getMe(userId);

        ApiResponse.ok(
            res,
            "User get successfully",
            { user }
        );
    } catch (error) {
        next(error);
    }
};

// LOGOUT
const logout = async (req, res, next) => {
    try {
        res.clearCookie("refreshToken");

        ApiResponse.ok(
            res,
            "Logout Success"
        );
    } catch (error) {
        next(error);
    }
};

export {
    register,
    login,
    refresh,
    getMe,
    logout
};
