import "./globals.css";
import Tabs from "../components/Tabs";
export const metadata = { title: "CSE 2027 Review", description: "Notes, quizzes, and games for the Civil Service Exam" };
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Tabs />
        <main>{children}</main>
      </body>
    </html>
  );
}
