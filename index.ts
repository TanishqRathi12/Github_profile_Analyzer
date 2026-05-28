import cors from "cors";
import express from "express";
import profileRouter from "./routes/profile";



const app = express();
const port = process.env.PORT || 4000;



app.use(cors());
app.use(express.json());
app.use("/api/profile", profileRouter);




app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
