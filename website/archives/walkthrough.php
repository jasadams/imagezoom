
<?php?>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml">
	<head>
		<meta http-equiv="Content-Type" content="application/xhtml+xml; charset=utf-8" />
		<meta name="generator" content="Movable Type 3.2" />
		
		        	        <title>Image Zoom -  Walkthrough</title>
		

		<link rel="stylesheet" href="http://imagezoom.yellowgorilla.net/stylesheets/styles-site.css" type="text/css" />
					<link rel="stylesheet" href="http://imagezoom.yellowgorilla.net/stylesheets/styles-html.css" type="text/css" />
		
		<link rel="stylesheet" title="Normal" href="http://imagezoom.yellowgorilla.net/stylesheets/size-normal.css" type="text/css" />
		<link rel="alternate stylesheet" title="Narrow" href="http://imagezoom.yellowgorilla.net/stylesheets/size-narrow.css" type="text/css" />
		<link rel="alternate stylesheet" title="Wide" href="http://imagezoom.yellowgorilla.net/stylesheets/size-wide.css" type="text/css" />
		<link rel="alternate" type="application/atom+xml" title="Atom" href="http://imagezoom.yellowgorilla.net/atom.xml" />
		<link rel="alternate" type="application/rss+xml" title="RSS 2.0" href="http://imagezoom.yellowgorilla.net/index.xml" />
		<link rel="EditURI" type="application/rsd+xml" title="RSD" href="http://imagezoom.yellowgorilla.net/rsd.xml" />
		<link rel="icon" href="/images/izIcon.png" type="image/x-icon" />
		<script type="text/javascript" src="http://imagezoom.yellowgorilla.net/scripts/code.js"></script>
		
	</head>
	<body class="menu_walkthrough">
		<div id="pagearea" >
			<div id="header" >
				<div id="top-top">
					<div id="widthsetting">
						<span id="stylenarrow"><a href="#" title="Click to switch to the Narrow page style" onclick="setActiveStyleSheet('Narrow'); return false;" onmouseover="window.status=''; return true;">narrow</a></span> |
						<span id="stylenormal"><a href="#" title="Click to switch to the Normal page style" onclick="setActiveStyleSheet('Normal'); return false;" onmouseover="window.status=''; return true;">normal</a></span> |
						<span id="stylewide"><a href="#" title="Click to switch to the Wide page style" onclick="setActiveStyleSheet('Wide'); return false;" onmouseover="window.status=''; return true;">wide</a></span>
					</div>
					<div id="searchbox">
						<div class="cb">
							<div class="i1">
								<div class="i2">
									<div class="i3">
										<form method="get" action="http://mt.yellowgorilla.net/mt-search.cgi">
											<div><input type="hidden" name="IncludeBlogs" value="6" /></div>
											<div><input id="template" type="hidden" name="Template" value="imagezoom" /></div>
											<div><input name="search" id="search" maxlength="24" alt="search" class="inputbox" type="text" size="20" value="search..."  onblur="if(this.value=='') this.value='search...';" onfocus="if(this.value=='search...') this.value='';" /></div>
										</form>
									</div>
								</div>
							</div>
							<div class="bb">
								<div></div>
							</div>
						</div>
					</div>

<!--
					<div class="menuImageZoom">
						<div class="topmenucb cb">
							<div class="topmenui1 i1">
								<div class="topmenui2 i2">
									<div class="topmenui3 i3">
<a href="http://imagezoom.yellowgorilla.net/">Image Zoom</a>
									</div>
								</div>
							</div>
							<div class="topmenubb bb">
								<div></div>
							</div>
						</div>
					</div>


					<div class="menuBlog">
						<div class="topmenucb cb">
							<div class="topmenui1 i1">
								<div class="topmenui2 i2">
									<div class="topmenui3 i3">
<a href="http://blog.yellowgorilla.net/">Blog</a>
									</div>
								</div>
							</div>
							<div class="topmenubb bb">
								<div></div>
							</div>
						</div>
					</div>
-->

				</div>

				<div id="top-bottom" class="cb">
					<div class="bt">
						<div></div>
					</div>
					<div class="i1">
						<div class="i2">
							<div class="i3">
								<div id="top-logo">
									<img class="img_logo" src="http://imagezoom.yellowgorilla.net/images/logo.png" style="width: 5em; height: 5em;" alt="Image Zoom Logo" />
									<h1><a href="http://imagezoom.yellowgorilla.net/">Image Zoom</a></h1>
									<span id="description">Image Zooming extension for Firefox and Thunderbird</span>
								</div>
							</div>
						</div>
					</div>
					<div class="bb">
						<div></div>
					</div>
				</div>
			</div>

			<div id="page-main">
										<div id="menucol">
					<div class="module">
						<div class="cb">
							<div class="bt moduletop">
								<div></div>
							</div>
							<div class="i1 moduleleft">
								<div class="i2 moduleright">
									<div class="i3 modulemiddle">

										<h2>Main Menu</h2>
										<ul>
											<li><a id="menu_home" href="http://imagezoom.yellowgorilla.net/">Home</a></li>
											<li><a id="menu_help" href="http://imagezoom.yellowgorilla.net/help/">Help</a></li>
											<li><a id="menu_faq" href="http://imagezoom.yellowgorilla.net/faq/">FAQ</a></li>
											<li><a id="menu_walkthrough" href="http://imagezoom.yellowgorilla.net/install/">Walkthrough</a></li>
											<li><a id="menu_development" href="https://github.com/jasadams/imagezoom">Development</a></li>
										</ul>
									</div>
								</div>
							</div>
						</div>
						<div class="bb modulebottom">
							<div></div>
						</div>
					</div>

					<div class="module">
						<div class="cb">
							<div class="bt moduletop">
								<div></div>
							</div>
							<div class="i1 moduleleft">
								<div class="i2 moduleright">
									<div class="i3 modulemiddle">

										<h2>Recent Versions</h2>
										<ul>
																							<li><a id="menu_version_063" href="http://imagezoom.yellowgorilla.net/archives/version_062.php">Version 0.6.3</a></li>
																							<li><a id="menu_version_06" href="http://imagezoom.yellowgorilla.net/archives/version_06.php">Version 0.6</a></li>
																							<li><a id="menu_version_054" href="http://imagezoom.yellowgorilla.net/archives/version_054.php">Version 0.5.4</a></li>
																							<li><a id="menu_version_053" href="http://imagezoom.yellowgorilla.net/archives/version_053.php">Version 0.5.3</a></li>
																							<li><a id="menu_version_052" href="http://imagezoom.yellowgorilla.net/archives/version_050.php">Version 0.5.2</a></li>
											
												<li><a id="menu_archives" href="http://imagezoom.yellowgorilla.net/archives/">All Releases</a></li>
										</ul>
									</div>
								</div>
							</div>
						</div>
						<div class="bb modulebottom">
							<div></div>
						</div>
					</div>

					<div class="module">
						<div class="cb">
							<div class="bt moduletop">
								<div></div>
							</div>
							<div class="i1 moduleleft">
								<div class="i2 moduleright">
									<div class="i3 modulemiddle">
										<div class="powered"><a href="http://dreamhost-promo-code.yellowgorilla.net/">
<span id="hosted">Hosted by</span><img src="http://imagezoom.yellowgorilla.net/images/80x15-e.png" alt="Dreamhost.com" style="width:8.33em; height:1.56em;" /><br />Get $97 Off</a>
</div>
									</div>
								</div>
							</div>
						</div>
						<div class="bb modulebottom">
							<div></div>
						</div>
					</div>

				</div>

				<div id="content-area" >
					<div class="cb">
						<div class="bt">
							<div></div>
						</div>
						<div class="i1">
							<div class="i2">
								<div class="i3">
									<div id="content">
										<div id="title"><h2>Walkthrough</h2></div>
																						<h6>January 03, 2010</h6>
											
<?php
if (preg_match("/opera/i",$_SERVER["HTTP_USER_AGENT"])) {
    $browser = TRUE;
} else if (preg_match("/gecko/i",$_SERVER["HTTP_USER_AGENT"])) {
    $browser = FALSE;
} else if (preg_match("/msie.[4|5|6|7]/i",$_SERVER["HTTP_USER_AGENT"])) {
    $browser = TRUE;
} else if (preg_match("/nav/i",$_SERVER["HTTP_USER_AGENT"]) ||
preg_match("/Mozilla\/4\./", $_SERVER["HTTP_USER_AGENT"])) {
    $browser = FALSE;
} else {
    $browser = FALSE;
}

if ($browser) {
?>
<h4>This site works better with Mozilla Firefox</h4>
<script type="text/javascript"><!--
google_ad_client = "pub-2195595802337393";
google_ad_width = 468;
google_ad_height = 60;
google_ad_format = "468x60_as_rimg";
google_cpa_choice = "CAAQj6eVzgEaCIxA5niBniDSKOm293M";
//--></script>
<script type="text/javascript" src="http://pagead2.googlesyndication.com/pagead/show_ads.js">
</script>
<?php
}
?>
											<p>Easy to use extension that works with Firefox and Thunderbird</p>
<p>If you have ever had an image that was too large to fit on your screen or too small to see the finer detail in your browser or email, then image zoom can help. Image zoom gives you complete control of the size of most images displayed in mozilla based software. Both individual images or whole pages of images can be zoomed.</p>

<div id="googleads">
<script type="text/javascript"><!--
google_ad_client = "pub-2195595802337393";
google_alternate_ad_url = "http://test.imagezoom.yellowgorilla.net/scripts/google_adsense_script.html";
google_ad_width = 468;
google_ad_height = 60;
google_ad_format = "468x60_as";
google_ad_type = "text_image";
google_ad_channel ="9610155448";
google_color_border = "7ACA5E";
google_color_bg = "C8F9B7";
google_color_link = "1A2E4D";
google_color_url = "1A2E4D";
google_color_text = "000000";
//--></script>
<script type="text/javascript"
  src="http://pagead2.googlesyndication.com/pagead/show_ads.js">
</script>
</div>
										<h3>Image Zoom Features</h3>
<p>Image Zoom integrates into your browser in a such way that you may not know about all the features that it provides. By completing this small introduction to Image Zoom, you can see exactly what features image zoom is adding to Firefox, Thunderbird or Mozilla.</p>
<h3>Scroll Wheel Zooming</h3>
<p>Now that you have image zoom installed, try zooming the firefox logo. Follow the instructions below which assume you have the default mouse options set.</p>
<p>Note:</p>
<ol>
	<li>You may need to disable "autoscrolling" to use the middle mouse button with image zoom.</li>
	<li>Using Mouse features can have unpredictable results when using with other mouse enabled extensions.</li>
	<li>Answers extension conflicts with mouse scrolling in Image Zoom. Contact authors for a fix or disable answers extension to use mouse zooming.</li>
</ol>

<table border="0" cellpadding="0" cellspacing="0">
  <tbody>
    <tr>
      <td>Hold down the right mouse button and scroll the mouse wheel back and forth to zoom in and out</td>

      <td colspan="1" rowspan="3"><img class="zoomdemo" alt="firefox_logo.png" src="http://imagezoom.yellowgorilla.net/images/firefox_logo.png" style="width: 26.78em; height: 25.72em;"/></td>
      <td></td>
    </tr>
    <tr>
      <td></td>
      <td>Hold down the right mouse button and click the left mouse button to fit the image to the screen</td>
    </tr>
    <tr>

      <td>Hold down the right mouse button and click the middle mouse button to restore the image to its original dimensions</td>
      <td></td>
    </tr>
  </tbody>
</table>

<h3>Context Menu Zooming</h3>
<img class="image-inline" alt="Image Zoom Context Menu" src="http://imagezoom.yellowgorilla.net/images/context_zoom_0.4.1.png" style="width:46.96em; height: 44.08em;" />
<p>By clicking on an Image in a webpage with the right mouse button, you can show the context menu which will have Image Zooming options. These items give you simple access to various zooming functions and their display in the context menu is configurable from the options. Try it out on the image to the right. "Image Fit" is particularly useful if you have a very high resolution image on a web page or in an email and you would like reduce it to the size of your screen.</p>
<p>Note: Image zoom does not work with background images or HTML inputs that appear as images</p>
<h3>Context Menu Rotating</h3>
<img class="image-inline" alt="Image Zoom Context Menu" src="http://imagezoom.yellowgorilla.net/images/context_rotate_0.4.1.png" style="width:38.50em; height: 34.76em;" />
<p>By clicking on an Image in a webpage with the right mouse button, you can show the context menu which will have Image Rotation options. These items give you simple access to various rotation functions and their display in the context menu is configurable from the options. Try it out on the image to the right.</p>
<p>Note: Image zoom does not work with background images or HTML inputs that appear as images</p>
										
									</div>
								</div>
							</div>
						</div>
						<div class="bb">
							<div></div>
						</div>
					</div>
				</div>
			</div>
	</div>
<div class="footer">&copy; 2006-2014 yellowgorilla.net</div>
</body>
</html>
