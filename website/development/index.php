

<?php?>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml">
	<head>
		<meta http-equiv="Content-Type" content="application/xhtml+xml; charset=utf-8" />
		<meta name="generator" content="Movable Type 3.2" />
		
		        	        <title>Image Zoom -  Development</title>
		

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
	<body class="menu_development">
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
<div id="uniblue"><div id="uniblue"><a href="http://promo-code.yellowgorilla.net/" style="display:block; text-decoration: none;padding:0 0 1.8em 0;"><img src="http://imagezoom.yellowgorilla.net/images/warning.jpg" style="float:left; border:none; padding: 0 0.7em 0 0;" alt="" /><span style="clear: none; font-size: 1.15em;">Over 80% Off Web Hosting:</span><br /><span style="color:blue; text-decoration: underline; font-size: 1em; padding-top:0.1em">Dreamhost Web Hosting from $1.87/month</span></a></div></div>
																			<div id="title"><h2>No Development Releases</h2></div>
																						<h6>August 12, 2004</h6>
											
<?php
if (preg_match("/opera/i",$_SERVER["HTTP_USER_AGENT"])) {
    $browser = TRUE;
} else if (preg_match("/gecko/i",$_SERVER["HTTP_USER_AGENT"])) {
    $browser = FALSE;
} else if (preg_match("/msie.[4|5|6|7|8]/i",$_SERVER["HTTP_USER_AGENT"])) {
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
<a href="http://www.mozilla.com/firefox?from=sfx&uid=0&t=305"><img border="0" alt="Spreadfirefox Affiliate Button" src="http://sfx-images.mozilla.org/affiliates/Buttons/firefox3/110x32_best-yet.png" /></a>
<?php
}
?>

											

										<p>There are no development releases at this time.</p>
<p>You can check the <a href="http://imagezoom.yellowgorilla.net/versions/">source database</a> for the latest trunk version or releases still under development. Absolutely no support is given for the extensions located there.</p>
												
									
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

