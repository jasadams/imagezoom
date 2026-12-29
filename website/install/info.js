var styleSheetNo = 4;

function getStyleNumber(styleName) {
	if (document.styleSheets[styleSheetNo].cssRules == undefined) {
		for (var i=0;i<document.styleSheets[styleSheetNo].rules.length;i++) {
			if (document.styleSheets[styleSheetNo].rules[i].selectorText.toUpperCase() == styleName.toUpperCase())
				return i;
		}
	} else {
		for (var i=0;i<document.styleSheets[styleSheetNo].cssRules.length;i++) {
			if (document.styleSheets[styleSheetNo].cssRules[i].selectorText.toUpperCase() == styleName.toUpperCase())
				return i;
		}
	}
	return -1;
}

if (this.window==top) {
	if (document.styleSheets[styleSheetNo].cssRules == undefined) {
		document.styleSheets[styleSheetNo].rules[getStyleNumber("#pagearea")].style.display = "";
		document.styleSheets[styleSheetNo].rules[getStyleNumber("html body")].style.textAlign = "center";
		document.styleSheets[styleSheetNo].rules[getStyleNumber("#googleads")].style.margin = "2em";
		document.styleSheets[styleSheetNo].rules[getStyleNumber("html body")].style.background = "#ffffff url(http://imagezoom.yellowgorilla.net/images/back_htmltop.gif) repeat-x top"
	} else {
		document.styleSheets[styleSheetNo].cssRules[getStyleNumber("#pagearea")].style.display = "";
		document.styleSheets[styleSheetNo].cssRules[getStyleNumber("html body")].style.textAlign = "center";
		document.styleSheets[styleSheetNo].cssRules[getStyleNumber("#googleads")].style.margin = "2em";
		document.styleSheets[styleSheetNo].cssRules[getStyleNumber("html body")].style.background = "#ffffff url(http://imagezoom.yellowgorilla.net/images/back_htmltop.gif) repeat-x top"
	}
}