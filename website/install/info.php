<?php

        if ($_GET['page']) 
        {
	        $page_number = $_GET['page'];
        }
        else
        {
                 $page_number = 0;
        }

		$channels = array("7443566227",
						  "9218168456",
						  "1254964236",
						  "9331959301",
						  "7513404628",
						  "6264904217",
						  "1280865425",
						  "5883000418",
						  "1004308860",
						  "7926591323");

		$pages = array(	"<h2 class='title'>TIVO</h2><p>I start my list of 10 with a little device called the TIVO. Whilst writing this software  I would sometimes become obsessed in a way or maybe I was just be in the mood to write at odd hours. For this reason a device such as the TIVO comes in very handy. I could be writing my software for 16 hours straight after which I really need a break and relax, but all my favourite TV shows are not on at 1:30 in the morning. But with the the TIVO or other such similar devices I was able to watch all my favourite programs at whatever hour I chose. It really was a lifesaver as a bit of relaxation time is always needed after writing but before going to bed.</p>",
						"<h2 class='title'>Digital Television</h2><p>Digital Television or DVB-t which stands for Digital Video Broadcasting - terrestrial, is the new generation of tv that has made some changes to the way we view television here in Australia. Some of the advantages of digital television is that it allows for much more customization and features to be added to the television service.</p><p>For one it integrates much better with your computer and other electronic devices to bring you much more features. One of the major benefits is that the television signal doesn't take up so much space and that several television channels can fit into the space of one analog channel. Digital TV also allows data casting so that data can also be sent out and accessed through the television that is related to the television program that you are watching. </p>",
						"<h2 class='title'>iPod</h2><p>I love my ipod so so much, With this little thing I can store all of my music and have access to it whenever I need. I usually have it plugged into my stereo here in the office and the actual device right next to my PC. This way I can quickly choose whatever music I like at the touch of a couple of buttons and have it playing through my stereo crystal clear. I also have a little solid state mp3 player for when I go jogging but that is the only time that I use it and it is getting quite old now. I recently caught a glimpse of the new ipod photo with its photo storage and display capabilities. I think this one will be very popular being able to keep ALL your photos and ALL your music in one little pocket sized device.</p>",
						"<h2 class='title'>Notebook Computers</h2><p>I use my notebook everyday. I mean I use it for 3 or four distinct things and usually someone is at the face of the computer for about 8-12 hours a day. I never turn it off and it has been running almost non-stop for almost 2 years.</p><p> The things I use it for principily is programming. I have programmed all the software I have written for mozilla plus all these websites that I am running using my one little old notebook.</p><p> I also use it for communication with close and distant friends and relatives. Whether it be instant messaging, email or even VOIP and Skype etc.</p><p> The third thing that I use it for is Multimedia. I watch Movies on my notebook, have my entire music collection on my notebook and even listen to far off radio stations on my machine. I really could never live without this little thing as I am on the move so much that a desktop machine just wouldn't suffice. So anyone who doesn't really have a peranent home, and needs to work most of their hours in front of a computer. I reccommend that you purchase a notebook and it will change your life. Maybe for the better :)</p>",
						"<h2 class='title'>Cellular Phones</h2><p>Believe it or not, I have done without a mobile phone for the last year and not missed it once. When I was in Australia I always had my phone with me, there seems to be a big mobile phone culture in Australia and everyone has had their own mobile now for at least 3 or 4 years. There was a time when people would use a mobile phone as some sort of status symbol and wear it on there belts or some other part of the body that is visible. Here in Argentina they are going through that right now. But now in Australia I think it is more cool not to be seen with a mobile phone, particularly if it is one of those old clunky brick models. The main thing I looked for when purchasing my last cellular phone was that it was small enough to fit in my pocket so I could just carry it around like a wallet. But I decided when I first came to Argentina that I would spend this year without a mobile and I can tell you that I haven't really missed having the phone, but neither has it made me realise that cellulars are a bad thing. I think when I get back to Australia I will purchase another phone and see if it will change my life this time.</p>",
						"<h2 class='title'>Snowboarding</h2><p>My absolute favourite passtime is snowboarding. I started off skiing in the year 1999 in the southern alps of New Zealand. The following summer, a couple of friend and I flew of to British Columbia in Canada where we skiied Whistler and Banff. It was the first time that I had seen mountains so big in my life and was such an experience to take the gondala up the mountain in Whistler. It just kept going up and up. That year holiday in Whistler and Banf was the first time I had tried snowboarding and from the 3rd or 4th day when I could actually get up and ride down the moutnain with comfort, I was hooked. Ever since that time I have spent all but the last couple of years travelling to the northern hemishpere in the summer and staying in the south for the winter. In 2002 I skiied in Chile for the first time and would have to say that was the best snowboarding experience of my life. metres of fresh powder, huge mountains, no people, no lines and it was dirt cheap. I went back again in 2003 however the snow was not that good in that year. This year I have stayed in Argentina and skiied the slopes a little bit here. Not the greatest snow or mountains I have seen in my life but very very acceptable and a lot of fun. Very very cheap too, I think I was paying like US$7 for a day pass. I quietly recommend to all who read this that they come to south america for your ski holiday. But not too many, I would like to keep this one for myself</p>",
						"<h2 class='title'>Broadband Internet</h2><p>This is one thing that in the year 2003 I ummmed and ahhhed about for a few months before finally taking the plunge and get the Broadband ADSL hooked up. The main reason I did it was that I was always on the internet and my flatmate was always wanting to use the phone. This was causing some tension between us so I took the plunge and got ADSL even though it was quite expensive at the time. From day one it changed the way that I did thing. For one, I could now just go and look things up at the drop of a hat rather than have to go through the whole dial-up process. Google was my new best friend and my answer to everything, Suddenly recipes, disputed arguments, communication needs could all be solved just by typing in a few words on my computer. I didn't really use the broadband part of the connection, but the always on part is the most important thing for me. Now I can't imagine my life without having some sort of permanent internet stream coming into the house. Apart from being my lifeline to my work, it is also my communication line to my distant friends and family in Australia. If you use the internet regularly but still don't have broadband. Go and get it, it will change your life :)</p>",
						"<h2 class='title'>Long Distance Phone Calls</h2><p>Lets face it, I couldn't live my life on the other side of the planet from my family without these. Being in a country where phone calls are very expensive I was forced to speak to my family and friends on the other side of the planet via the voice facilities of the instant messenger programs. This wasn't bad as I could also get the webcam up and running and see who I was talking to as well as speak to them. But to tell you the truth, with very slow refresh rates on the video, sound dropouts and voice quality problems, not to mention that most of my friends were never on the internet when I wanted to speak to them, I longed for the phone and the old fashion phone call.</p><p>Now there seems to be a convergence of the two technologies which I think is very much for the better. I use a VOIP provider in australia to place my long distance phone calls now and I am saving a packet. Instead of dialing on the regular phone here in my houes and paying like US$1/minute, now I just set myself down at my computer and use a softphone to dial via a VOIP service. My voice travels all the way to Australia via the internet and once it arrives the the servers of my VOIP provider, my voice is transfered to the plain old telephone system where it then proceeds to arrive to the destination phone. The people at the other end do not know that I am calling from a computer, I can hear them perfectly with good quality and little or no delay, and it only costs me like 5c/min now. Its still pretty much only for the geeks but pretty soon I think VOIP will make it to the mainstream</p>",
						"<h2 class='title'>Payday Loans</h2><p>I needed a personal loan to get things started over here in Argentina but I now am here and have the time to write this image zoom software.</p>",
						"<h2 class='title'>Website Hosting</h2><p>To get this site up and running, I needed to fine a good company to host my website, I got a good domain name and signed up for a 12 month contract, very easy!</p>");
	?>


<?php?>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml">
	<head>
		<meta http-equiv="Content-Type" content="application/xhtml+xml; charset=utf-8" />
		<meta name="generator" content="Movable Type 3.2" />
		
		        	        <title>Image Zoom -  Image Zoom Info</title>
		

		<link rel="stylesheet" href="http://imagezoom.yellowgorilla.net/stylesheets/styles-site.css" type="text/css" />
		
		<link rel="stylesheet" title="Normal" href="http://imagezoom.yellowgorilla.net/stylesheets/size-normal.css" type="text/css" />
		<link rel="alternate stylesheet" title="Narrow" href="http://imagezoom.yellowgorilla.net/stylesheets/size-narrow.css" type="text/css" />
		<link rel="alternate stylesheet" title="Wide" href="http://imagezoom.yellowgorilla.net/stylesheets/size-wide.css" type="text/css" />
		<link rel="alternate" type="application/atom+xml" title="Atom" href="http://imagezoom.yellowgorilla.net/atom.xml" />
		<link rel="alternate" type="application/rss+xml" title="RSS 2.0" href="http://imagezoom.yellowgorilla.net/index.xml" />
		<link rel="EditURI" type="application/rsd+xml" title="RSD" href="http://imagezoom.yellowgorilla.net/rsd.xml" />
		<link rel="icon" href="/images/izIcon.png" type="image/x-icon" />
		<script type="text/javascript" src="http://imagezoom.yellowgorilla.net/scripts/code.js"></script>
					<link rel="stylesheet" href="http://imagezoom.yellowgorilla.net/install/info.css" type="text/css" />
			<script type="text/javascript" src="http://imagezoom.yellowgorilla.net/install/info.js"></script>
		
	</head>
	<body class="menu_image_zoom_info">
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
<h3>
<?php
	if ($page_number > 0){
		echo "<a href=\"http://imagezoom.yellowgorilla.net/install/info.php?page=";
		echo $page_number - 1;
		echo "\">";
	}
	echo "&laquo; Prev";
	if ($page_number > 0){
		echo "</a>";
	}
	echo " | ";
	if ($page_number < 9){
		echo "<a href=\"http://imagezoom.yellowgorilla.net/install/info.php?page=";
		echo $page_number + 1;
		echo "\">";
	}
	echo "Next &raquo;";
	if ($page_number < 9){
		echo "</a>";
	}
?>
	</h3>
<p>
<?php echo $pages[$page_number]; ?>
</p>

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
	</div>
<?php

	if (($page_number == 0) ||
		($page_number == 1) ||
		($page_number == 2) ||
		($page_number == 3) ||
		($page_number == 4) ||
		($page_number == 5) ||
		($page_number == 6) ||
		($page_number == 7)) {

		echo "<div id=\"googleads\">\n";
		echo "<script type=\"text/javascript\"><!--\n";
		echo "google_ad_client = \"pub-2195595802337393\";\n";
		echo "google_ad_width = 468;\n";
		echo "google_ad_height = 60;";
		echo "google_ad_format = \"468x60_as\";\n";
		echo "google_ad_channel =\"";
		echo $channels[$page_number];
		echo "\";";
		echo "google_ad_type = \"text\";\n";
		echo "google_page_url = document.location;\n";
		echo "google_color_border = \"7ACA5E\";\n";
		echo "google_color_bg = \"FFFFFF\";\n";
		echo "google_color_link = \"1A2E4D\";\n";
		echo "google_color_url = \"1A2E4D\";\n";
		echo "google_color_text = \"000000\";\n";
		echo "//--></script>\n";
		echo "<script type=\"text/javascript\"\n";
		echo "src=\"http://pagead2.googlesyndication.com/pagead/show_ads.js\">\n";
		echo "</script>\n";
		echo "</div>\n";
	}
?>
</body>
</html>