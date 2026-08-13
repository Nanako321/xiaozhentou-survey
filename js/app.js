(function () {
  const TOTAL_QUESTIONS = QUESTIONS.length;
  const DRAFT_STORAGE_PREFIX = "xiaozhentou-survey:draft";
  const state = {
    identity: "",
    identityOtherText: "",
    answers: {}
  };

  const form = document.querySelector("#questionnaire");
  const loading = document.querySelector("#loading");
  const identityOptions = document.querySelector("#identityOptions");
  const identityOtherWrap = document.querySelector("#identityOtherWrap");
  const identityOtherInput = document.querySelector("#identity_other");
  const draftNotice = document.querySelector("#draftNotice");
  const draftMissingText = document.querySelector("#draftMissingText");
  const continueDraftButton = document.querySelector("#continueDraft");
  const restartDraftButton = document.querySelector("#restartDraft");
  const submitButton = document.querySelector(".submit-card button[type=\"submit\"]");
  const beforeScene = document.querySelector("#questionsBeforeScene");
  const afterScene = document.querySelector("#questionsAfterScene");
  const resultLayer = document.querySelector("#resultLayer");
  const resultTitle = document.querySelector("#resultTitle");
  const resultMessage = document.querySelector("#resultMessage");
  const resultBadge = document.querySelector("#resultBadge");
  const resultLetter = document.querySelector("#resultLetter");
  const resultActions = document.querySelector("#resultActions");
  const scene3 = document.querySelector("#scene3");
  const scene4PromptText = document.querySelector("#scene4PromptText");
  const playScene2Button = document.querySelector("#playScene2");
  const replayScene2Button = document.querySelector("#replayScene2");
  const playScene4Button = document.querySelector("#playScene4");
  const thanks = document.querySelector("#thanks");
  const replayScene1Button = document.querySelector("#replayScene1");
  const questionnaireStart = document.querySelector(".hero-card");
  const questionsAfterScene = document.querySelector("#questionsAfterScene");
  const videoLayer = document.querySelector("#videoLayer");
  const sceneVideo = document.querySelector("#sceneVideo");
  const skipVideoButton = document.querySelector("#skipVideo");
  const videoLoading = document.querySelector("#videoLoading");
  const videoFallback = document.querySelector("#videoFallback");
  const videoTitle = document.querySelector("#videoTitle");
  const resumeVideoButton = document.querySelector("#resumeVideo");
  const fallbackSkipVideoButton = document.querySelector("#fallbackSkipVideo");
  const sceneStartPrompt = document.querySelector("#sceneStartPrompt");
  const startScene1Button = document.querySelector("#startScene1");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const videoSources = {
    scene1: "videos/scene1-web-v2.mp4",
    scene2: "videos/scene2-web-v2.mp4",
    scene3: "videos/scene3-web-v2.mp4",
    scene4: "videos/scene4-web-v2.mp4"
  };
  const backgroundTracks = [
    "audio/bieku-sunzheng.mp3",
    "audio/yifenzhong-aimei-lusitong.mp3",
    "audio/yuji-sunzheng-lusitong.mp3",
    "audio/my-love.mp3",
    "audio/summer-presto-erhu.mp3"
  ];
  const backgroundMusic = new Audio();
  const backgroundVolume = 0.16;
  let activeVideoScene = "";
  let videoDone = false;
  let backgroundMusicBlocked = false;
  let shouldResumeBackgroundMusic = false;
  let latestSubmissionComplete = false;
  let lastSubmission = null;
  let currentIdentityKey = "";
  let pendingDraft = null;
  let isRestoringDraft = false;
  const preloadedVideos = {};
  let backgroundMusicPrepared = false;
  let playbackTimeoutId = 0;

  function createOption(name, value, label, checked, index) {
    const optionId = `${name}_option_${index}`;
    const labelEl = document.createElement("label");
    labelEl.className = "option-card";
    labelEl.htmlFor = optionId;

    const input = document.createElement("input");
    input.type = "radio";
    input.id = optionId;
    input.name = name;
    input.value = value;
    input.checked = checked;

    const fakeRadio = document.createElement("span");
    fakeRadio.className = "option-dot";
    fakeRadio.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.className = "option-text";
    text.textContent = label;

    labelEl.append(input, fakeRadio, text);
    return labelEl;
  }

  function renderIdentity() {
    IDENTITY_OPTIONS.forEach((option, index) => {
      identityOptions.appendChild(createOption("identity", option, option, state.identity === option, index));
    });
  }

  function renderQuestion(question) {
    const section = document.createElement("section");
    section.className = "question-card";
    section.dataset.questionId = question.id;

    const heading = document.createElement("div");
    heading.className = "question-heading";

    const number = document.createElement("p");
    number.className = "question-number";
    number.textContent = `Q${question.number}`;

    const title = document.createElement("h2");
    title.textContent = question.title;

    heading.append(number, title);
    section.appendChild(heading);

    if (question.type === "single") {
      const optionList = document.createElement("div");
      optionList.className = "option-list";

      question.options.forEach((option, index) => {
        optionList.appendChild(createOption(question.id, option, option, state.answers[question.id]?.choice === option, index));
      });
      section.appendChild(optionList);

      if (question.hasOther) {
        const otherWrap = document.createElement("div");
        otherWrap.className = "other-wrap";
        otherWrap.dataset.otherFor = question.id;

        const label = document.createElement("label");
        label.className = "other-label";
        label.textContent = "其他：";
        label.htmlFor = `${question.id}_other`;

        const input = document.createElement("textarea");
        input.id = `${question.id}_other`;
        input.name = `${question.id}_other`;
        input.placeholder = "可以补充具体答案……";
        input.rows = 3;
        input.value = state.answers[question.id]?.otherText || "";
        otherWrap.append(label, input);
        section.appendChild(otherWrap);
      }
    }

    if (question.type === "text") {
      const input = document.createElement("textarea");
      input.name = question.id;
      input.placeholder = "写一点点也可以...";
      input.rows = 4;
      input.value = state.answers[question.id]?.text || "";
      section.appendChild(input);
    }

    if (question.type === "scale") {
      const min = question.min || 1;
      const max = question.max || 10;
      const savedValue = state.answers[question.id]?.value || "";
      const currentValue = savedValue || String(Math.round((min + max) / 2));
      const scaleWrap = document.createElement("div");
      scaleWrap.className = "scale-field";

      const value = document.createElement("div");
      value.className = "scale-value";
      value.textContent = savedValue ? `${savedValue} 分` : "还没选择";

      const input = document.createElement("input");
      input.type = "range";
      input.name = question.id;
      input.min = String(min);
      input.max = String(max);
      input.step = "1";
      input.value = currentValue;
      input.dataset.touched = savedValue ? "true" : "false";
      input.setAttribute("aria-label", question.title);

      const ticks = document.createElement("div");
      ticks.className = "scale-ticks";
      ticks.innerHTML = `<span>${min}</span><span>${max}</span>`;

      input.addEventListener("input", () => {
        input.dataset.touched = "true";
        value.textContent = `${input.value} 分`;
      });

      scaleWrap.append(value, input, ticks);
      section.appendChild(scaleWrap);
    }

    if (question.type === "pairedText") {
      const group = document.createElement("div");
      group.className = "paired-fields";
      question.fields.forEach((field, index) => {
        const label = document.createElement("label");
        label.className = "field-label";
        label.textContent = `${field}：`;

        const input = document.createElement("textarea");
        input.name = `${question.id}_${index}`;
        input.placeholder = "这一格留给你...";
        input.rows = 3;
        input.value = state.answers[question.id]?.fields?.[index] || "";

        label.appendChild(input);
        group.appendChild(label);
      });
      section.appendChild(group);
    }

    return section;
  }

  function renderQuestions() {
    QUESTIONS.slice(0, 8).forEach((question) => {
      beforeScene.appendChild(renderQuestion(question));
    });
    QUESTIONS.slice(8).forEach((question) => {
      afterScene.appendChild(renderQuestion(question));
    });
  }

  function readAnswers() {
    const data = new FormData(form);
    state.identity = data.get("identity") || "";
    state.identityOtherText = state.identity === "其他" ? data.get("identity_other") || "" : "";
    state.answers = {};

    QUESTIONS.forEach((question) => {
      if (question.type === "single") {
        const choice = data.get(question.id) || "";
        state.answers[question.id] = {
          type: "single",
          choice,
          otherText: choice === "其他" ? data.get(`${question.id}_other`) || "" : ""
        };
      }

      if (question.type === "text") {
        state.answers[question.id] = {
          type: "text",
          text: data.get(question.id) || ""
        };
      }

      if (question.type === "scale") {
        const input = form.querySelector(`input[name="${question.id}"]`);
        state.answers[question.id] = {
          type: "scale",
          value: input?.dataset.touched === "true" ? input.value : ""
        };
      }

      if (question.type === "pairedText") {
        state.answers[question.id] = {
          type: "pairedText",
          fields: question.fields.map((_, index) => data.get(`${question.id}_${index}`) || "")
        };
      }
    });
  }

  function isStoredQuestionAnswered(question, answer) {
    if (!answer) return false;

    if (question.type === "single") {
      return Boolean(answer.choice);
    }

    if (question.type === "text") {
      return answer.text.trim().length > 0;
    }

    if (question.type === "scale") {
      return Boolean(answer.value);
    }

    if (question.type === "pairedText") {
      return answer.fields.every((field) => field.trim().length > 0);
    }

    return false;
  }

  function isQuestionAnswered(question) {
    return isStoredQuestionAnswered(question, state.answers[question.id]);
  }

  function getAnsweredCount() {
    return QUESTIONS.filter(isQuestionAnswered).length;
  }

  function getUnansweredQuestions(answers = state.answers) {
    return QUESTIONS.filter((question) => !isStoredQuestionAnswered(question, answers[question.id]));
  }

  function getFirstQuestionElement(question) {
    return question ? document.querySelector(`[data-question-id="${question.id}"]`) : null;
  }

  function getIdentityKey(identity) {
    if (!identity) return "";
    const index = IDENTITY_OPTIONS.indexOf(identity);
    if (identity === "其他") return "identity-other";
    if (index >= 0) return `identity-${index}`;
    return `identity-custom-${encodeURIComponent(identity)}`;
  }

  function getDraftKey(identityKey = currentIdentityKey) {
    return identityKey ? `${DRAFT_STORAGE_PREFIX}:${QUESTIONNAIRE_VERSION}:${identityKey}` : "";
  }

  function readDraft(identityKey = currentIdentityKey) {
    const key = getDraftKey(identityKey);
    if (!key) return null;

    try {
      const rawDraft = localStorage.getItem(key);
      if (!rawDraft) return null;
      const draft = JSON.parse(rawDraft);
      return draft?.questionnaireVersion === QUESTIONNAIRE_VERSION ? draft : null;
    } catch (error) {
      console.error("Draft read failed", error);
      return null;
    }
  }

  function saveDraftForKey(identityKey = currentIdentityKey) {
    const key = getDraftKey(identityKey);
    if (!key || !state.identity) return;

    const draft = {
      identity: state.identity,
      identityOtherText: state.identityOtherText,
      answers: state.answers,
      savedAt: new Date().toISOString(),
      questionnaireVersion: QUESTIONNAIRE_VERSION,
      completed: getAnsweredCount() === TOTAL_QUESTIONS
    };

    try {
      localStorage.setItem(key, JSON.stringify(draft));
    } catch (error) {
      console.error("Draft save failed", error);
    }
  }

  function clearDraftForCurrentIdentity() {
    const key = getDraftKey();
    if (key) localStorage.removeItem(key);
  }

  function formatQuestionNumbers(questions) {
    return questions.map((question) => question.number).join("、");
  }

  function hideDraftNotice() {
    pendingDraft = null;
    draftNotice.hidden = true;
  }

  function showDraftNotice(draft) {
    const unanswered = getUnansweredQuestions(draft.answers || {});
    pendingDraft = draft;
    draftMissingText.textContent = unanswered.length
      ? `还有第 ${formatQuestionNumbers(unanswered)} 题没有回答。`
      : "上次已经答完啦，可以继续查看或重新填写。";
    draftNotice.hidden = false;
  }

  function clearAnswerInputs() {
    QUESTIONS.forEach((question) => {
      if (question.type === "single") {
        form.querySelectorAll(`input[name="${question.id}"]`).forEach((input) => {
          input.checked = false;
        });
        const otherInput = form.querySelector(`[name="${question.id}_other"]`);
        if (otherInput) otherInput.value = "";
      }

      if (question.type === "text") {
        const input = form.querySelector(`[name="${question.id}"]`);
        if (input) input.value = "";
      }

      if (question.type === "scale") {
        const input = form.querySelector(`input[name="${question.id}"]`);
        const min = question.min || 1;
        const max = question.max || 10;
        if (input) {
          input.value = String(Math.round((min + max) / 2));
          input.dataset.touched = "false";
        }
        const value = input?.closest(".scale-field")?.querySelector(".scale-value");
        if (value) value.textContent = "还没选择";
      }

      if (question.type === "pairedText") {
        question.fields.forEach((_, index) => {
          const input = form.querySelector(`[name="${question.id}_${index}"]`);
          if (input) input.value = "";
        });
      }
    });
  }

  function restoreDraft(draft) {
    isRestoringDraft = true;
    const answers = draft.answers || {};
    state.answers = answers;
    identityOtherInput.value = draft.identity === "其他" ? draft.identityOtherText || "" : identityOtherInput.value;

    QUESTIONS.forEach((question) => {
      const answer = answers[question.id];

      if (question.type === "single") {
        form.querySelectorAll(`input[name="${question.id}"]`).forEach((input) => {
          input.checked = input.value === answer?.choice;
        });
        const otherInput = form.querySelector(`[name="${question.id}_other"]`);
        if (otherInput) otherInput.value = answer?.otherText || "";
      }

      if (question.type === "text") {
        const input = form.querySelector(`[name="${question.id}"]`);
        if (input) input.value = answer?.text || "";
      }

      if (question.type === "scale") {
        const input = form.querySelector(`input[name="${question.id}"]`);
        if (input) {
          const min = question.min || 1;
          const max = question.max || 10;
          input.value = answer?.value || String(Math.round((min + max) / 2));
          input.dataset.touched = answer?.value ? "true" : "false";
        }
        const value = input?.closest(".scale-field")?.querySelector(".scale-value");
        if (value) value.textContent = answer?.value ? `${answer.value} 分` : "还没选择";
      }

      if (question.type === "pairedText") {
        question.fields.forEach((_, index) => {
          const input = form.querySelector(`[name="${question.id}_${index}"]`);
          if (input) input.value = answer?.fields?.[index] || "";
        });
      }
    });

    readAnswers();
    updateOtherInputs();
    isRestoringDraft = false;
    saveDraftForKey();
    hideDraftNotice();
  }

  function checkDraftForCurrentIdentity() {
    const draft = readDraft();
    if (draft) {
      showDraftNotice(draft);
    } else {
      hideDraftNotice();
    }
  }

  function goToQuestionnaire() {
    questionnaireStart.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  }

  function playScene1() {
    playSceneVideo("scene1", goToQuestionnaire);
  }

  function openScene1StartPrompt() {
    resetVideoPlayer({ clearSource: false });
    pauseBackgroundMusicForVideo();
    activeVideoScene = "scene1";
    videoDone = false;
    videoLayer.hidden = false;
    document.body.classList.add("has-modal");
    videoFallback.hidden = true;
    fallbackSkipVideoButton.hidden = true;
    sceneStartPrompt.hidden = false;
    setVideoLoading(false);

    sceneVideo.onerror = () => {
      setVideoLoading(false);
      showVideoFallback("视频好像走丢了 🥲", "跳过继续");
    };
    skipVideoButton.onclick = () => completeVideoScene("scene1", goToQuestionnaire);
    resumeVideoButton.onclick = () => completeVideoScene("scene1", goToQuestionnaire);
    startScene1Button.onclick = () => {
      sceneStartPrompt.hidden = true;
      setVideoLoading(true);
      playScene1();
    };
  }

  function primeScene1Video() {
    sceneVideo.preload = "auto";
    sceneVideo.muted = true;
    sceneVideo.playsInline = true;
    if (sceneVideo.getAttribute("src") !== videoSources.scene1) {
      sceneVideo.src = videoSources.scene1;
      sceneVideo.load();
    }
  }

  function setupBackgroundMusic() {
    backgroundMusic.loop = true;
    backgroundMusic.volume = backgroundVolume;
    backgroundMusic.preload = "none";
  }

  function prepareBackgroundMusic() {
    if (backgroundMusicPrepared) return;
    const randomTrack = backgroundTracks[Math.floor(Math.random() * backgroundTracks.length)];
    backgroundMusic.src = randomTrack;
    backgroundMusic.preload = "auto";
    backgroundMusic.load();
    backgroundMusicPrepared = true;
  }

  function playBackgroundMusic() {
    prepareBackgroundMusic();
    if (!backgroundMusic.src || !videoLayer.hidden) return;
    backgroundMusic.volume = backgroundVolume;
    backgroundMusic.play()
      .then(() => {
        backgroundMusicBlocked = false;
      })
      .catch(() => {
        backgroundMusicBlocked = true;
      });
  }

  function pauseBackgroundMusicForVideo() {
    shouldResumeBackgroundMusic = true;
    backgroundMusic.pause();
  }

  function resumeBackgroundMusicAfterVideo() {
    if (shouldResumeBackgroundMusic) {
      playBackgroundMusic();
    }
    shouldResumeBackgroundMusic = false;
  }

  function unlockBackgroundMusic() {
    if (backgroundMusicBlocked && videoLayer.hidden) {
      playBackgroundMusic();
    }
  }

  function setVideoLoading(isLoading) {
    videoLoading.classList.toggle("is-hidden", !isLoading);
  }

  function clearPlaybackTimeout() {
    if (!playbackTimeoutId) return;
    window.clearTimeout(playbackTimeoutId);
    playbackTimeoutId = 0;
  }

  function armPlaybackTimeout(sceneId, onSlow) {
    clearPlaybackTimeout();
    playbackTimeoutId = window.setTimeout(() => {
      if (videoDone || activeVideoScene !== sceneId || videoLayer.hidden || videoLoading.classList.contains("is-hidden")) return;
      onSlow();
    }, 12000);
  }

  function preloadSceneVideo(sceneId) {
    if (!videoSources[sceneId] || preloadedVideos[sceneId]) return;

    const video = document.createElement("video");
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    video.src = videoSources[sceneId];
    video.load();
    preloadedVideos[sceneId] = video;
  }

  function preloadNextScene(sceneId) {
    if (sceneId === "scene1") preloadSceneVideo("scene2");
    if (sceneId === "scene2") preloadSceneVideo("scene3");
    if (sceneId === "scene3" && getAnsweredCount() === TOTAL_QUESTIONS) preloadSceneVideo("scene4");
  }

  function resetVideoPlayer(options = {}) {
    const shouldClearSource = options.clearSource !== false;
    clearPlaybackTimeout();
    sceneVideo.pause();
    if (shouldClearSource) {
      sceneVideo.removeAttribute("src");
      sceneVideo.load();
    }
    sceneVideo.onplaying = null;
    sceneVideo.ontimeupdate = null;
    sceneVideo.onended = null;
    sceneVideo.onerror = null;
    activeVideoScene = "";
    videoDone = false;
    setVideoLoading(false);
    videoFallback.hidden = true;
    fallbackSkipVideoButton.hidden = true;
    sceneStartPrompt.hidden = true;
    document.body.classList.remove("has-modal");
    videoLayer.hidden = true;
  }

  function completeVideoScene(sceneId, onComplete) {
    if (videoDone || activeVideoScene !== sceneId) return;
    videoDone = true;
    if (sceneId === "scene1") prepareBackgroundMusic();
    preloadNextScene(sceneId);
    resetVideoPlayer({ clearSource: false });
    onComplete();
    resumeBackgroundMusicAfterVideo();
  }

  function showVideoFallback(message, buttonText, options = {}) {
    clearPlaybackTimeout();
    setVideoLoading(false);
    sceneStartPrompt.hidden = true;
    videoTitle.textContent = message;
    resumeVideoButton.textContent = buttonText;
    fallbackSkipVideoButton.textContent = options.skipText || "跳过继续";
    fallbackSkipVideoButton.hidden = !options.showSkip;
    videoFallback.hidden = false;
  }

  function startScenePlayback(sceneId, onSlow) {
    videoFallback.hidden = true;
    fallbackSkipVideoButton.hidden = true;
    sceneStartPrompt.hidden = true;
    setVideoLoading(true);
    sceneVideo.muted = false;
    sceneVideo.playsInline = true;
    if (!sceneVideo.getAttribute("src") && videoSources[sceneId]) sceneVideo.src = videoSources[sceneId];
    if (sceneVideo.readyState === HTMLMediaElement.HAVE_NOTHING) sceneVideo.load();
    armPlaybackTimeout(sceneId, onSlow);

    try {
      sceneVideo.currentTime = 0;
    } catch (error) {
      console.warn("Scene video could not seek to start", error);
    }

    const playPromise = sceneVideo.play();
    if (!playPromise?.catch) return;

    playPromise.catch((error) => {
      clearPlaybackTimeout();
      console.error("Scene video playback failed", error);
      sceneVideo.pause();
      try {
        sceneVideo.currentTime = 0;
      } catch (seekError) {
        console.warn("Scene video could not reset after playback failure", seekError);
      }
      showVideoFallback("点一下开始小剧场", "点一下继续播放");
    });
  }

  function playSceneVideo(sceneId, onComplete) {
    const sourceAlreadyPrimed = sceneVideo.getAttribute("src") === videoSources[sceneId];
    const shouldLoadVideo = !sourceAlreadyPrimed || sceneVideo.readyState === HTMLMediaElement.HAVE_NOTHING;
    resetVideoPlayer({ clearSource: !sourceAlreadyPrimed });
    pauseBackgroundMusicForVideo();
    activeVideoScene = sceneId;
    videoDone = false;
    videoLayer.hidden = false;
    document.body.classList.add("has-modal");
    sceneStartPrompt.hidden = true;
    setVideoLoading(true);
    if (!sourceAlreadyPrimed) sceneVideo.src = videoSources[sceneId];
    sceneVideo.muted = false;
    sceneVideo.playsInline = true;
    sceneVideo.preload = sceneId === "scene1" ? "auto" : "metadata";
    if (shouldLoadVideo) sceneVideo.load();

    const finish = () => completeVideoScene(sceneId, onComplete);
    const showSlowFallback = () => {
      sceneVideo.pause();
      showVideoFallback("视频加载有点慢 🥲", "重新播放", { showSkip: true });
    };

    const handlePlaybackStarted = () => {
      clearPlaybackTimeout();
      setVideoLoading(false);
      videoFallback.hidden = true;
      fallbackSkipVideoButton.hidden = true;
    };
    sceneVideo.onplaying = handlePlaybackStarted;
    sceneVideo.ontimeupdate = () => {
      if (!sceneVideo.paused && sceneVideo.currentTime > 0) handlePlaybackStarted();
    };
    sceneVideo.onended = finish;
    sceneVideo.onerror = () => {
      clearPlaybackTimeout();
      showVideoFallback("视频好像走丢了 🥲", "跳过继续");
    };
    skipVideoButton.onclick = finish;
    fallbackSkipVideoButton.onclick = finish;
    resumeVideoButton.onclick = () => {
      if (sceneVideo.error) {
        finish();
        return;
      }

      videoFallback.hidden = true;
      startScenePlayback(sceneId, showSlowFallback);
    };

    startScenePlayback(sceneId, showSlowFallback);
  }

  function unlockQuestionsAfterScene() {
    document.body.classList.remove("scene2-pending");
    document.body.classList.add("scene2-done");
    replayScene2Button.hidden = false;
    questionsAfterScene.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  }

  function finishScene2() {
    unlockQuestionsAfterScene();
  }

  function playScene2() {
    playSceneVideo("scene2", finishScene2);
  }

  function showScene4Prompt() {
    closeResultLayer();
    updateProgress();
    latestSubmissionComplete = getAnsweredCount() === TOTAL_QUESTIONS;
    scene3.hidden = false;
    if (latestSubmissionComplete) {
      scene4PromptText.textContent = "刚才那段之后，故事还没完全结束。";
      playScene4Button.hidden = false;
    } else {
      scene4PromptText.textContent = "全部回答解锁隐藏内容。";
      playScene4Button.hidden = true;
    }
    scene3.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
  }

  function showFinalThanks() {
    closeResultLayer();
    scene3.hidden = true;
    thanks.hidden = false;
    thanks.querySelector(".sticker").textContent = "♡ 谢谢你 ♡";
    thanks.querySelector("h2").textContent = "好啦，这次真的没有了 ♡";
    thanks.querySelector("p:last-child").textContent = "谢谢你认真（或者不认真）回答小枕头的问题！";
    if (!thanks.querySelector("#backToQuestionnaire")) {
      thanks.appendChild(setButton("回到问卷", "secondary-button", () => {
        thanks.hidden = true;
        questionnaireStart.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      }));
      thanks.lastElementChild.id = "backToQuestionnaire";
    }
    thanks.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
  }

  function playScene4() {
    playSceneVideo("scene4", showFinalThanks);
  }

  function createSubmissionId() {
    if (globalThis.crypto?.randomUUID) {
      return globalThis.crypto.randomUUID();
    }

    return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (char) =>
      (Number(char) ^ Math.random() * 16 >> Number(char) / 4).toString(16)
    );
  }

  function updateOtherInputs() {
    const isIdentityOtherOpen = state.identity === "其他";
    identityOtherWrap.classList.toggle("is-open", isIdentityOtherOpen);
    identityOtherInput.disabled = !isIdentityOtherOpen;

    QUESTIONS.filter((question) => question.hasOther).forEach((question) => {
      const otherWrap = document.querySelector(`[data-other-for="${question.id}"]`);
      const selected = form.querySelector(`input[name="${question.id}"]:checked`);
      const isOpen = selected?.value === "其他";
      otherWrap.classList.toggle("is-open", isOpen);
      const textarea = otherWrap.querySelector("textarea");
      textarea.disabled = !isOpen;
    });
  }

  function updateProgress(options = {}) {
    const shouldSaveDraft = options.saveDraft !== false;
    readAnswers();
    updateOtherInputs();
    if (shouldSaveDraft && !isRestoringDraft) saveDraftForKey();
  }

  function makeSubmission() {
    const count = getAnsweredCount();
    return {
      submission_id: createSubmissionId(),
      submittedAt: new Date().toISOString(),
      identity: state.identity,
      identityOtherText: state.identityOtherText,
      answers: state.answers,
      answeredCount: count,
      actualAnsweredCount: count,
      totalQuestionCount: TOTAL_QUESTIONS,
      isComplete: count === TOTAL_QUESTIONS
    };
  }

  function makeSupabasePayload(submission) {
    return {
      submission_id: submission.submission_id,
      identity: submission.identity,
      answered_count: submission.answeredCount,
      total_question_count: submission.totalQuestionCount,
      is_complete: submission.isComplete,
      answers: {
        identityOtherText: submission.identityOtherText,
        actualAnsweredCount: submission.actualAnsweredCount,
        totalQuestionCount: submission.totalQuestionCount,
        answers: submission.answers
      },
      questionnaire_version: QUESTIONNAIRE_VERSION
    };
  }

  async function saveSubmissionToSupabase(submission) {
    const { error } = await surveyDb
      .from("survey_submissions")
      .insert(makeSupabasePayload(submission));

    if (error) {
      throw error;
    }
  }

  function setSubmitting(isSubmitting) {
    submitButton.disabled = isSubmitting;
    submitButton.textContent = isSubmitting ? "正在交卷……" : "就回答这些，交卷！♡";
  }

  function closeResultLayer() {
    resultLayer.hidden = true;
    document.body.classList.remove("has-modal");
  }

  function showThanks() {
    closeResultLayer();
    thanks.hidden = false;
    thanks.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function showScene3() {
    playSceneVideo("scene3", showScene4Prompt);
  }

  function setButton(text, className, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;
    button.addEventListener("click", onClick);
    return button;
  }

  function showSubmissionResult(isComplete) {
    latestSubmissionComplete = isComplete;
    resultBadge.textContent = "💌";
    resultTitle.textContent = "💌 已经收到你的回答啦！";
    resultMessage.textContent = isComplete
      ? "全部问题都已经回答完整，先看一段小剧场吧。"
      : "先看一段小剧场吧。全部回答后，可以继续解锁最后的隐藏内容 ♡";
    resultLetter.hidden = false;
    resultActions.replaceChildren(
      setButton("继续看小剧场", "primary-button", showScene3),
      setButton("先回问卷", "secondary-button", closeResultLayer)
    );
    resultLayer.hidden = false;
    document.body.classList.add("has-modal");
  }

  function showSubmitError() {
    resultBadge.textContent = "🥲";
    resultTitle.textContent = "好像没送到 🥲";
    resultMessage.textContent = "再试一次？";
    resultLetter.hidden = true;
    resultActions.replaceChildren(
      setButton("重新提交", "primary-button", retryLastSubmission),
      setButton("继续修改", "secondary-button", closeResultLayer)
    );
    resultLayer.hidden = false;
    document.body.classList.add("has-modal");
  }

  async function submitSurvey(submission) {
    lastSubmission = submission;
    setSubmitting(true);

    try {
      await saveSubmissionToSupabase(submission);
      console.log("M7 Supabase submission saved", submission);
      saveDraftForKey();
      showSubmissionResult(submission.isComplete);
    } catch (error) {
      console.error("M7 Supabase submission failed", error);
      showSubmitError();
    } finally {
      setSubmitting(false);
    }
  }

  function retryLastSubmission() {
    updateProgress();
    submitSurvey(makeSubmission());
  }

  function handleIdentitySelectionChange() {
    if (currentIdentityKey) saveDraftForKey(currentIdentityKey);

    readAnswers();
    currentIdentityKey = getIdentityKey(state.identity);
    clearAnswerInputs();
    readAnswers();
    updateOtherInputs();
    checkDraftForCurrentIdentity();
  }

  function handleFormInput(event) {
    if (event.target?.name === "identity") return;
    updateProgress();
  }

  function handleFormChange(event) {
    if (event.target?.name === "identity") {
      handleIdentitySelectionChange();
      return;
    }

    updateProgress();
  }

  function bindEvents() {
    form.addEventListener("input", handleFormInput);
    form.addEventListener("change", handleFormChange);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      updateProgress();
      const submission = makeSubmission();
      submitSurvey(submission);
    });

    resultLayer.addEventListener("click", (event) => {
      if (event.target === resultLayer) closeResultLayer();
    });

    playScene2Button.addEventListener("click", playScene2);
    replayScene2Button.addEventListener("click", playScene2);
    playScene4Button.addEventListener("click", playScene4);
    replayScene1Button.addEventListener("click", playScene1);
    continueDraftButton.addEventListener("click", () => {
      if (!pendingDraft) return;
      const unanswered = getUnansweredQuestions(pendingDraft.answers || {});
      restoreDraft(pendingDraft);
      const target = getFirstQuestionElement(unanswered[0]) || beforeScene;
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
    });
    restartDraftButton.addEventListener("click", () => {
      clearDraftForCurrentIdentity();
      clearAnswerInputs();
      hideDraftNotice();
      updateProgress({ saveDraft: false });
    });
    window.addEventListener("pointerdown", unlockBackgroundMusic, { passive: true });
    window.addEventListener("keydown", unlockBackgroundMusic);
  }

  function init() {
    document.body.classList.add("scene2-pending");
    primeScene1Video();
    setupBackgroundMusic();
    renderIdentity();
    renderQuestions();
    bindEvents();
    updateProgress();

    window.setTimeout(() => {
      loading.classList.add("is-hidden");
      window.setTimeout(() => {
        loading.remove();
        openScene1StartPrompt();
      }, 280);
    }, 520);
  }

  init();
})();
