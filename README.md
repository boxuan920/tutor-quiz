# 家教隨堂測驗系統（tutor-quiz）

給家教課使用的隨堂測驗網頁：建立學生、出題（支援數學公式與圖片）、上課時開啟測驗並控制答案顯示。

## 技術
- 前端：React + Vite，部署在 Vercel
- 後端：Supabase（Auth、Postgres + RLS、Storage）

## 本機開發
```powershell
npm install
npm run dev
```
需要 `.env.local`（格式見 `.env.example`）。

## 資料庫
`supabase/` 內的 SQL 依編號順序在 Supabase SQL Editor 執行。
