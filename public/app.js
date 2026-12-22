"use strict";

const grid = document.querySelector("#cards");
const template = document.querySelector("#card");
const platformTemplate = document.querySelector("#platform");
const platforms = { chatgpt: "ChatGPT", muse: "Muse", skill: "スキル" };
const loadStatus = document.querySelector("#load-status");
const manual = document.querySelector("#manual");
const manualText = document.querySelector("#manual-text");

async function checkedFetch(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response;
}

function makeCard(item) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.dataset.tone = item.tone;
  card.querySelector(".stamp img").src = "./icons/" + encodeURIComponent(item.icon);
  card.querySelector(".category").textContent = item.category;
  card.querySelector("h3").textContent = item.title;
  card.querySelector(".description").textContent = item.description;
  const actions = card.querySelector(".platform-actions");
  for (const [id, platform] of Object.entries(platforms)) {
    if (item.files[id]) actions.append(makeActions(item.title, platform, item.files[id]));
  }
  return card;
}

function makeActions(title, platform, file) {
  const row = platformTemplate.content.firstElementChild.cloneNode(true);
  row.dataset.platform = platform.toLowerCase();
  const isSkill = file.endsWith(".md");
  row.querySelector(".platform-name").textContent = isSkill ? "スキル（SKILL.md）" : platform + " 用";
  const copy = row.querySelector(".copy");
  const label = copy.querySelector("span");
  const download = row.querySelector(".download");
  const feedback = row.querySelector(".feedback");
  const path = "./settings/" + encodeURIComponent(file);
  copy.setAttribute("aria-label", title + (isSkill ? "のスキルをコピー" : "・" + platform + "用の設定をコピー"));
  download.setAttribute("aria-label", title + (isSkill ? "のSKILL.md" : "・" + platform + "用のJSON") + "をダウンロード");
  download.querySelector("span").textContent = isSkill ? "SKILL.md" : "JSON";
  download.href = path;
  download.download = file;

  let source;
  let reset;
  function status(message, state = "ok") {
    feedback.dataset.state = state;
    feedback.textContent = message;
  }

  // Preload the exact text so that writeText is called directly in the
  // click gesture, without waiting on network access (important on iOS).
  async function load() {
    try {
      source = await (await checkedFetch(path)).text();
      if (!isSkill) JSON.parse(source);
      label.textContent = isSkill ? "スキルをコピー" : "設定をコピー";
      status("");
    } catch (error) {
      source = undefined;
      label.textContent = "再読み込み";
      status(isSkill ? "スキルを読み込めませんでした。" : "設定を読み込めませんでした。", "error");
    } finally {
      copy.disabled = false;
    }
  }

  copy.addEventListener("click", async () => {
    if (source === undefined) {
      copy.disabled = true;
      label.textContent = "読み込み中…";
      await load();
      if (source !== undefined) status("読み込みました。もう一度押してコピー。");
      return;
    }
    clearTimeout(reset);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(source);
      label.textContent = "コピーしました";
      status(isSkill ? "コピーしました。スキルの置き場所か指示欄に貼り付けてください。" : platform === "Muse" ? "コピーしました。新しいサイドチャットに貼り付けてください。" : "コピーしました。新しいチャットに貼り付けてください。");
      reset = setTimeout(() => { label.textContent = isSkill ? "スキルをコピー" : "設定をコピー"; }, 2300);
    } catch (error) {
      label.textContent = isSkill ? "スキルをコピー" : "設定をコピー";
      status("自動コピーできませんでした。", "error");
      manualText.value = source;
      manual.showModal();
      manualText.focus();
      manualText.select();
    }
  });

  load();
  return row;
}

async function start() {
  try {
    const entries = await (await checkedFetch("./catalog.json")).json();
    grid.replaceChildren(...entries.map(makeCard));
    document.querySelector("#count").textContent = entries.length + "種類";
    loadStatus.hidden = true;
  } catch (error) {
    loadStatus.textContent = "設定一覧を読み込めませんでした。ページを再読み込みしてください。";
  }
}

start();

