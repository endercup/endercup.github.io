---
layout: default
tags: ["記憶","AI"]
key: "papa"
title: "PAPA／大肥魚"
category: "個人 AI 專案"
stamp: "2026-11-10"
summary: "讓個人智慧體記得先前的對話，也能在約定的時間接著做事。"
art: "fish"
related: ["memory","dive"]
section: "projects"
rank: 0
permalink: "/papa/"
---
## 隔了幾天，還能接著聊嗎？

一個專案往往散落在好幾次對話裡。第一次談的是目標，第二次換了做法，幾天後再回來，最值得找回的可能只有當時為什麼改變決定。

德杯把這個問題放進 PAPA（Persistent Autonomous Personal Agent）的設計裡，並替這個智慧體取名「大肥魚」。

## 從本機對話開始

計畫以 Raspberry Pi 5 作為常駐裝置，先讓對話與記憶能在本機運作。短期記憶保留眼前的討論，長期記憶則需要把不同對話裡的線索連起來，等相同的話題再次出現時再取回。

## 記得之後，還要能行動

自主排程是另一個設計目標。當任務需要隔一段時間再繼續，大肥魚得記住上一次做到哪裡、什麼時候該回來，以及接下來要做什麼。這也是「持續」對這個專案的兩層意義。
