'use strict';

document.addEventListener('DOMContentLoaded', function () {
  var statusEl = document.getElementById('status');
  var resultsEl = document.getElementById('results');

  function showError(message) {
    statusEl.textContent = message;
    statusEl.classList.add('error');
  }

  function render(result) {
    statusEl.classList.add('hidden');
    resultsEl.classList.remove('hidden');

    var scoreNum = document.getElementById('scoreNum');
    scoreNum.textContent = result.score;
    scoreNum.classList.add(result.score >= 80 ? 'good' : result.score >= 50 ? 'ok' : 'bad');
    document.getElementById('scoreFill').style.width = result.score + '%';
    document.getElementById('scoreLabel').textContent =
      result.score >= 80 ? 'Good — the basics look solid.'
      : result.score >= 50 ? 'Okay — a few basics need attention.'
      : 'Needs work — several basics are missing.';

    var list = document.getElementById('checkList');
    list.innerHTML = '';
    result.checks.forEach(function (check) {
      var li = document.createElement('li');
      var left = document.createElement('div');
      var lbl = document.createElement('div');
      lbl.className = 'lbl';
      lbl.textContent = check.label;
      var det = document.createElement('div');
      det.className = 'det';
      det.textContent = check.detail;
      left.appendChild(lbl);
      left.appendChild(det);
      var badge = document.createElement('span');
      badge.className = 'badge ' + check.status;
      badge.textContent = check.points + ' / ' + check.max;
      li.appendChild(left);
      li.appendChild(badge);
      list.appendChild(li);
    });

    document.getElementById('wordCount').textContent = result.wordCount;
    document.getElementById('internalLinks').textContent = result.internalLinks;
    document.getElementById('externalLinks').textContent = result.externalLinks;
    document.getElementById('imageCount').textContent =
      result.imageCount + (result.imagesMissingAlt ? ' (' + result.imagesMissingAlt + ' missing alt)' : '');
    document.getElementById('titleText').textContent =
      result.title ? result.title + ' (' + result.titleLength + ' characters)' : 'No title tag found.';
    document.getElementById('metaText').textContent =
      result.metaDescription ? result.metaDescription + ' (' + result.metaDescriptionLength + ' characters)' : 'No meta description found.';
    document.getElementById('h1Text').textContent =
      result.h1Texts.length ? result.h1Texts.join(' | ') : 'No H1 heading found.';
  }

  function run() {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (!tabs || !tabs.length) {
        showError('Could not find the active tab.');
        return;
      }
      var tab = tabs[0];
      if (!tab.url || !/^https?:/.test(tab.url)) {
        showError('SEO Quick Check only works on normal web pages (http/https). It cannot analyse browser pages such as chrome:// or the Web Store.');
        return;
      }
      // Step 1: inject the analyser into the page.
      chrome.scripting.executeScript(
        { target: { tabId: tab.id }, files: ['content.js'] },
        function () {
          if (chrome.runtime.lastError) {
            showError('Could not analyse this page: ' + chrome.runtime.lastError.message);
            return;
          }
          // Step 2: read the result the analyser stored on the page.
          chrome.scripting.executeScript(
            { target: { tabId: tab.id }, func: function () { return window.__SEO_QUICK_CHECK__; } },
            function (results) {
              if (chrome.runtime.lastError) {
                showError('Could not read the analysis: ' + chrome.runtime.lastError.message);
                return;
              }
              var result = results && results[0] && results[0].result;
              if (!result) {
                showError('The analysis returned no result. Try reloading the page and opening the extension again.');
                return;
              }
              if (result.error) {
                showError('The analysis failed: ' + result.error);
                return;
              }
              render(result);
            }
          );
        }
      );
    });
  }

  run();
});
