import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import adminRouter from "./admin";
import lessonsRouter from "./lessons";
import communityRouter from "./community";
import resourcesRouter from "./resources";
import liveSessionsRouter from "./live-sessions";
import coursesRouter from "./courses";
import classMessagesRouter from "./class-messages";
import privateLessonsRouter from "./private-lessons";
import privateMessagesRouter from "./private-messages";
import homeworkRouter from "./homework";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(adminRouter);
router.use(lessonsRouter);
router.use(communityRouter);
router.use(resourcesRouter);
router.use(liveSessionsRouter);
router.use(coursesRouter);
router.use(classMessagesRouter);
router.use(privateLessonsRouter);
router.use(privateMessagesRouter);
router.use(homeworkRouter);

export default router;
