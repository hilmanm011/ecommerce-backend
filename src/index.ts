import app from "./app";
import { environment } from "./config";

app.listen(environment.PORT, () => {
  console.log(`🚀 Server running on http://localhost:${environment.PORT}`);
});
