const americanOnly = require("./american-only.js");
const americanToBritishSpelling = require("./american-to-british-spelling.js");
const americanToBritishTitles = require("./american-to-british-titles.js");
const britishOnly = require("./british-only.js");

const reverseDict = (obj) => {
  return Object.assign(
    {},
    ...Object.entries(obj).map(([k, v]) => ({ [v]: k }))
  );
};

class Translator {
  toBritishEnglish(text) {
    const dict = { ...americanOnly, ...americanToBritishSpelling };
    const titles = americanToBritishTitles;
    const timeRegex = /([1-9]|1[012]):[0-5][0-9]/g;
    const translated = this.translate(text, dict, titles, timeRegex, "toBritish");
    return translated || text;
  }

  toAmericanEnglish(text) {
    const dict = { ...britishOnly, ...reverseDict(americanToBritishSpelling) };
    const titles = reverseDict(americanToBritishTitles);
    const timeRegex = /([1-9]|1[012]).[0-5][0-9]/g;
    const translated = this.translate(text, dict, titles, timeRegex, "toAmerican");
    return translated || text;
  }

  translate(text, dict, titles, timeRegex, locale) {
    const matchesMap = {};

    // 1️⃣ Multi-word dictionary entries first
    const dictKeys = Object.keys(dict).sort((a, b) => b.length - a.length);
    dictKeys.forEach((key) => {
      const re = new RegExp(`\\b${key}\\b`, "gi");
      const matches = text.match(re);
      if (matches) {
        matches.forEach((match) => {
          matchesMap[match] = dict[key];
        });
      }
    });

    // 2️⃣ Titles/honorifics with robust regex
    const titleKeys = Object.keys(titles).sort((a, b) => b.length - a.length);
    titleKeys.forEach((titleKey) => {
      const re = new RegExp(`(?<!\\w)${titleKey}(?!\\w)`, "gi"); // fixed
      const matches = text.match(re);
      if (matches) {
        matches.forEach((match) => {
          matchesMap[match] =
            titles[titleKey].charAt(0).toUpperCase() + titles[titleKey].slice(1);
        });
      }
    });

    // 3️⃣ Time conversion
    const matchedTimes = text.match(timeRegex);
    if (matchedTimes) {
      matchedTimes.forEach((t) => {
        if (locale === "toBritish") {
          matchesMap[t] = t.replace(":", ".");
        } else {
          matchesMap[t] = t.replace(".", ":");
        }
      });
    }

    // 4️⃣ No matches
    if (Object.keys(matchesMap).length === 0) return null;

    // 5️⃣ Return translations
    const translation = this.replaceAll(text, matchesMap);
    const translationWithHighlight = this.replaceAllWithHighlight(text, matchesMap);
    return [translation, translationWithHighlight];
  }

  replaceAll(text, matchesMap) {
    const re = new RegExp(Object.keys(matchesMap).join("|"), "gi");
    return text.replace(re, (matched) => matchesMap[matched]);
  }

  replaceAllWithHighlight(text, matchesMap) {
    const re = new RegExp(Object.keys(matchesMap).join("|"), "gi");
    return text.replace(re, (matched) => `<span class="highlight">${matchesMap[matched]}</span>`);
  }
}

module.exports = Translator;
