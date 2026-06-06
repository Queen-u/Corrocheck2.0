# CorroCheck — Mobile Corrosion Inspection and Reporting System

## Group Name
Group 7

---

## Team Members

| Name | Student Number |
|---|---|
| Elise S Shaumbwa | 225049473 |
| Martha N Martin | 225076799 |
| Penny P Hamunyela | 225058219 |
| Nghoshi Immanuel | 225062127 |
| Elia CN Daniel | 222126698 |
| Tomas Shiyanga | 225077663 |
| Willhem N Hishongwa | 225079224 |
| Luiise N Shatilwapo | 225060221 |
| Ndateelela Nghuumono | 225065150 |
| Emilia Alveta | 222143738 |
| Natangwe Tuyapeni | 225086034 |
| Timoteus Johannes | 225076985 |
| Touno E Ndivayele | 224119346 |
| Elizabeth Nuugonya | 225066963 |
| FN Hangula | 222136855 |

---

## Engineering Domain
Metallurgical Engineering

---

## Description
CorroCheck is a mobile application designed to modernize and simplify the process of corrosion inspection for engineers, inspectors, and maintenance personnel. The app allows users to capture or upload images of metallic structures, classify the type of corrosion present — including uniform, galvanic, pitting, and crevice corrosion — and assign a severity level of Low, Medium, or High. Each inspection is saved as a detailed report containing the image, corrosion type, severity rating, GPS or manually entered location, date, and notes, all of which can be retrieved and reviewed at any time through the app's history feature. Built with React Native and Expo for cross-platform mobile use, and powered by Firebase for secure cloud storage and user authentication, CorroCheck aims to reduce manual errors and improve the consistency and accessibility of corrosion inspection data in the field.

---

## Tech Stack

| Area | Technology |
|---|---|
| Mobile App | React Native + Expo |
| Backend Server | Node.js |
| Database | Firebase Firestore |
| File Storage | Firebase Storage |
| Authentication | Firebase Auth |
| Version Control | Git + GitHub |
| Design | Figma |

---

## Branch Rules
- Never push directly to `main`
- Every feature gets its own branch: `feature/your-feature name`
- When done, open a Pull Request and wait for the Project Manager or GitHub Manager to review and approve it

---

## Figma Prototype

View the CorroCheck prototype here:
https://www.figma.com/proto/9Tr9lqcNSDtei18gyi0bn8/Corrosion-App-UI-Design-System?node-id=1-2&t=bWEaf3XfufAsTNH4-1


## Firebase and model setup

Create a `.env` file at the project root using the keys from `.env.example`, then point `EXPO_PUBLIC_MODEL_API_URL` to your backend `/api/predict` route.

The corrosion-type model lives in `backend/services/modelService.js`. That file is the single adapter you replace when connecting your real classifier.
