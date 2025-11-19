window.onload = init;

var Player,cr,i,j,k,TNB,TLT,Dep,case2Dep,okrandom = 0,okgene = 0, oknbc = 0,nbCaseSelect = 0;
var case1 = 0,case2 = 0, case3 = 0, case4 = 0, casex,casenew;
var lastcase = ["X","0","0","0","0"];

var nbcJ1 = 0, nbcJ2 = 0, PointsJ1 = 0, PointsJ2 = 0;

var Jeton = new Array(); //Tableau des Jetons
//Declaration des images
Jeton['J1'] = new Image();
Jeton['J2'] = new Image();
Jeton['J1S'] = new Image();
Jeton['J2S'] = new Image();
Jeton['CVIDE'] = new Image();

//Definition lien images
Jeton['J1'].src = "images/J1.png";
Jeton['J2'].src = "images/J2.png";
Jeton['J1S'].src = "images/J1S.png";
Jeton['J2S'].src = "images/J2S.png";
Jeton['CVIDE'].src = "images/CVIDE.png";

//Definition nombre d'images
var NBJ1FIX = 20; //NB de Jetons, le total doit faire 64 (8*8)
var NBJ2FIX = 20;
var NBCVIDEFIX = 24;
Jeton['J1'].nb = NBJ1FIX; //Maxi
var NBJ1 = NBJ1FIX; //En cour
Jeton['J2'].nb = NBJ2FIX;
var NBJ2 = NBJ2FIX;
Jeton['CVIDE'].nb = NBCVIDEFIX;
var NBCVIDE = NBCVIDEFIX;

//Fontion pour les ombres
var OmbreOn = function(e) {
	e.target.src = "images/"+e.target.name+"O.png";
};
var OmbreOff = function(e) {
	e.target.src = "images/"+e.target.name+".png";
};

function init() {

	InitGrille();

	var TestGeneAlign = DetectAlign();
	
	while(TestGeneAlign != 0) { //Gebere jusqu'a ce que ka grille soit valide
	
		DeleteGrille();
		InitGrille();
		TestGeneAlign = DetectAlign();
	}
	
	//Initialisation des textes
	var txttour = document.createTextNode('x'); 
	var tour = document.getElementById("tour");
	tour.appendChild(txttour); 
	
	var txtinfo = document.createTextNode('x'); 
	var info = document.getElementById("info");
	info.appendChild(txtinfo); 
	
	var txtalignJ1 = document.createTextNode('0'); 
	var alignJ1 = document.getElementById("alignJ1");
	alignJ1.appendChild(txtalignJ1); 
	
	var txtalignJ2 = document.createTextNode('0'); 
	var alignJ2 = document.getElementById("alignJ2");
	alignJ2.appendChild(txtalignJ2); 
	
	var txtPointsJ1 = document.createTextNode('0'); 
	var PointsJ1 = document.getElementById("PointsJ1");
	PointsJ1.appendChild(txtPointsJ1); 
	
	var txtPointsJ2 = document.createTextNode('0'); 
	var PointsJ2 = document.getElementById("PointsJ2");
	PointsJ2.appendChild(txtPointsJ2); 
	
	Play();
}

function Play(){
	Player = 2;
	ChangePlayer();
	
	for (j=1;j<=8;j++){ //Boucle des ABCDEFGH
		for(i=1;i<=8;i++){ //Boucle des 12345678
			var imgbyid = document.getElementById('img'+WhatIsNB(j)+i); //Recupere l'id de l'image
			imgbyid.addEventListener('mouseover', OmbreOn, false); //active les ombres
			imgbyid.addEventListener('mouseout', OmbreOff, false);
			imgbyid.addEventListener('click', function(e) { //Lorsque l'on clique sur la case
				e.target.removeEventListener('mouseover', OmbreOn, false); //desactive les ombres 
				e.target.removeEventListener('mouseout', OmbreOff, false);
				nbCaseSelect++; //Compteur de case selectionné
				//SetTxtInfo('Vous avez selectionner '+nbCaseSelect+' Case(s)');
				e.target.src = "images/"+e.target.name+"S.png";
				if (case1 == 0){
					okplay('audioclic', 15); //joue le son
					case1 = e.target.id.replace('img', ''); //enleve le img de l'id
					lastcase[1] = case1;
				} else if (case2 == 0){
					if (e.target.id.replace('img', '') != case1){ //Verifie si case selec != case 1
						if(CaseAlignOk(case1,e.target.id.replace('img', '')) != 1){
							case2 = e.target.id.replace('img', '');
							lastcase[2] = case2;
							case2Dep = Dep;
							okplay('audioclic', 15); //joue le son
						} else {
							e.target.src = "images/"+e.target.name+".png";
							nbCaseSelect = nbCaseSelect - 1;
							e.target.addEventListener('mouseover', OmbreOn, false); //active les ombres
							e.target.addEventListener('mouseout', OmbreOff, false);
							BadCResetL();
						}
					} else { //s'il est déjà selec, raz
						RAZIMG();
						BadCResetL();
					}
				} else if (case3 == 0){
					if ((e.target.id.replace('img', '') != case1) && (e.target.id.replace('img', '') != case2)){ //Verifie si case selec =! case1&2
						if(CaseAlignOk(case2,e.target.id.replace('img', '')) != 1){
							case3 = e.target.id.replace('img', '');
							lastcase[3] = case3;
							okplay('audioclic', 15); //joue le son	
						} else {
							e.target.src = "images/"+e.target.name+".png";
							nbCaseSelect = nbCaseSelect - 1;
							e.target.addEventListener('mouseover', OmbreOn, false); //active les ombres
							e.target.addEventListener('mouseout', OmbreOff, false);
							BadCResetL();
						}
					} else {
						RAZIMG();
						BadCResetL();
					}
				} else {
					if ((e.target.id.replace('img', '') != case1) && (e.target.id.replace('img', '') != case2) && (e.target.id.replace('img', '') != case3) && (e.target.id.replace('img', '') != case4)){ //Different des autres et d'elle meme !
						if (nbCaseSelect > 4){ //Test maxi
							nbCaseSelect = nbCaseSelect - 1;
							e.target.src = "images/"+e.target.name+".png";
							e.target.addEventListener('mouseover', OmbreOn, false); //active les ombres
							e.target.addEventListener('mouseout', OmbreOff, false);
							BadCResetL();
							alert('Vous avez selectionner le maximum de cases');
						} else {
							if(CaseAlignOk(case3,e.target.id.replace('img', '')) != 1){
								case4 = e.target.id.replace('img', '');
								lastcase[4] = case4;
								okplay('audioclic', 15); //joue le son
							} else {
								e.target.src = "images/"+e.target.name+".png";
								nbCaseSelect = nbCaseSelect - 1;
								e.target.addEventListener('mouseover', OmbreOn, false); //active les ombres
								e.target.addEventListener('mouseout', OmbreOff, false);
								BadCResetL();
							}
						}
					} else {
						RAZIMG();
						BadCResetL();
					}
				}
				//SetTxtInfo('case1='+case1+'<br/>case2='+case2+'<br/>case3='+case3+'<br/>case4='+case4+' nb='+nbCaseSelect);
				SetTxtInfo(nbCaseSelect+' cases s&eacute;lection&eacute;es');
			}, false);
		
		}
	}
}	

function Valider(){
	if ((nbCaseSelect == 0) || (nbCaseSelect == 1)){ //Verifie si nbcaseselect est 2 3 ou 4
		alert('Vous devez sélectionner 2, 3 ou 4 cases !');
		return 1;
	}
	if(nbCaseSelect == 2){
		lastcase[3] = "0";
		lastcase[4] = "0";
		var imgcase1 = document.getElementById('img'+case1); 
		var imgcase2 = document.getElementById('img'+case2);
		var imgtemp1name = imgcase1.name;
		var imgtemp2name = imgcase2.name;
		imgcase1.src = Jeton[imgtemp2name].src; //Modifie l'adresse 
		imgcase1.name = imgtemp2name; // Modifie le nom
		//alert('on va mettre l');
		//imgcase1.src = "images/"+imgtemp2name+"L.png";
		//alert('ya l');
		imgcase2.src = Jeton[imgtemp1name].src;
		imgcase2.name = imgtemp1name;
	} else if (nbCaseSelect == 3){
		lastcase[4] = "0";
		var imgcase1 = document.getElementById('img'+case1); 
		var imgcase3 = document.getElementById('img'+case3);
		var imgtemp1name = imgcase1.name;
		var imgtemp3name = imgcase3.name;
		imgcase1.src = Jeton[imgtemp3name].src; //Modifie l'adresse 
		imgcase1.name = imgtemp3name; // Modifie le nom
		imgcase3.src = Jeton[imgtemp1name].src;
		imgcase3.name = imgtemp1name;
	} else {
		var imgcase1 = document.getElementById('img'+case1); 
		var imgcase4 = document.getElementById('img'+case4);
		var imgtemp1name = imgcase1.name;
		var imgtemp4name = imgcase4.name;
		imgcase1.src = Jeton[imgtemp4name].src; //Modifie l'adresse 
		imgcase1.name = imgtemp4name; // Modifie le nom
		imgcase4.src = Jeton[imgtemp1name].src;
		imgcase4.name = imgtemp1name;
		
		var imgcase2 = document.getElementById('img'+case2); 
		var imgcase3 = document.getElementById('img'+case3);
		var imgtemp2name = imgcase2.name;
		var imgtemp3name = imgcase3.name;
		imgcase2.src = Jeton[imgtemp3name].src; //Modifie l'adresse 
		imgcase2.name = imgtemp3name; // Modifie le nom
		imgcase3.src = Jeton[imgtemp2name].src;
		imgcase3.name = imgtemp2name;
	}
	DetectAlign(1); //compte le nb d'allign par joueur
	SetTxtalignJ1(nbcJ1);
	PointsJ1 = PointsJ1 + nbcJ1; //additionne points
	PointsJ2 = PointsJ2 + nbcJ2;
	SetTxtalignJ2(nbcJ2);
	SetTxtPointsJ1(PointsJ1); 
	SetTxtPointsJ2(PointsJ2); 
	ChangePlayer();
	okplay('audiovalidok', 85); //joue le son
}

function CaseAlignOk(casex,casenew){ //Test si l'alignement est possible, ex : casex=A1 casenew=B1, RETOURNE : 0 si ok et 1 ni pas ok !

	var casex1; //1er caractere de casex
	casex1 = WhatIsLetter(casex.substring(0,casex.length-1)); //retire le dernier caractere et le transforme au chiffre correspondant avec WhatIsLetter
	var casenew1; //1er caractere de casenew
	casenew1 = WhatIsLetter(casenew.substring(0,casenew.length-1)); //retire le dernier caractere et le transforme au chiffre correspondant avec WhatIsLetter
	
	var casex2; //2eme caractere de casex
	casex2 = casex.substring(1,casex.length); //retire le 1er caractere
	var casenew2; //2eme caractere de casenew
	casenew2 = casenew.substring(1,casenew.length); //retire le 1er caractere
	casenewok = casenew1 + "" + casenew2; //Coordonnée de casenew avec chiffre
	
	if(casex1 == casenew1){ //Deplacement, 0=Horizontal, 1=Vertical
		Dep = 1;
	} else {
		Dep = 0;
	}
	
	//Coordonnée de tout les Bon deplacement posible
	var Bon1 = 0,Bon2 = 0,Bon3 = 0,Bon4 = 0;
	if (nbCaseSelect > 2){
		if(case2Dep == 0){
			Bon1 = (parseInt(casex1) + 1) + casex2;
			Bon2 = (parseInt(casex1) - 1) + casex2;
		} else {
			Bon3 = casex1 + "" + (parseInt(casex2) + 1);
			Bon4 = casex1 + "" + (parseInt(casex2) - 1);
		}
	} else {
		Bon1 = (parseInt(casex1) + 1) + casex2;
		Bon2 = (parseInt(casex1) - 1) + casex2;
		Bon3 = casex1 + "" + (parseInt(casex2) + 1);
		Bon4 = casex1 + "" + (parseInt(casex2) - 1);
	}

	//alert('Bon1='+Bon1+' Bon2='+Bon2+' Bon3='+Bon3+' Bon4='+Bon4+'\ncasex1='+casex1+' casex2='+casex2+' casenew1='+casenew1+' casenew2='+casenew2+' Dep='+Dep+' case2Dep='+case2Dep);
	if ((casenewok == Bon1) || (casenewok == Bon2) || (casenewok == Bon3) || (casenewok == Bon4)){
		return 0; //deplacement ok !
	} else {
		return 1; //deplacemnet pas ok !
	}

}

function ChangePlayer(){
	RAZIMG();
	if (Player == 1){ //changement de joueur
		Player = 2;
	} else {
		Player = 1;
	}
	SetTxtTour('<b>Joueur '+Player+'</b>');
	//SetTxtInfo('Sélectionnez 2, 3 ou 4 carrés<br>Last1='+lastcase[1]+' Last2='+lastcase[2]+' Last3='+lastcase[3]+' Last4='+lastcase[4]);
	SetTxtInfo('S&eacute;lectionnez 2, 3 ou 4 carr&eacute;s');
}

function RAZIMG(){ //Remet les img sans selection
	case1 = 0,case2 = 0, case3 = 0, case4 = 0, nbCaseSelect = 0;
	for (j=1;j<=8;j++){ //Boucle des ABCDEFGH
		for(i=1;i<=8;i++){ //Boucle des 12345678
			var imgbyid = document.getElementById('img'+WhatIsNB(j)+i); //Recupere l'id de l'image
			imgbyid.src = Jeton[imgbyid.name].src;
			imgbyid.addEventListener('mouseover', OmbreOn, false); //active les ombres
			imgbyid.addEventListener('mouseout', OmbreOff, false);
		}
	}
}

function InitGrille(){

	//Initialisation des images dans le tableau
	for (j=1;j<=8;j++){ //Boucle des ABCDEFGH
	
		for(i=1;i<=8;i++){ //Boucle des 12345678
			var imgGene = document.createElement("img"); //creer balise IMG
				imgGene.id = 'img'+WhatIsNB(j)+i; //Creer l'ID
				
				okrandom = 0;
				while(okrandom != 1){ //Boucle pour avoir le bon nombre de Jeton
					var imgrandom = Math.floor((Math.random()*3)+1); //choisi nb entre 1 et 3 : 1=J1 ; 2 = J2 ; 3 = CVIDE
					if(imgrandom == 1){
						if(NBJ1 != 0){
							NBJ1 = NBJ1 - 1;
							okrandom = 1;
						}
					}
					else if (imgrandom == 2){
						if(NBJ2 != 0){
							NBJ2 = NBJ2 - 1;
							okrandom = 1;
						} 
					}
					else {
						if(NBCVIDE != 0){
							NBCVIDE = NBCVIDE - 1;
							okrandom = 1;
						}
					}
				}
				if(imgrandom == 1){
					imgGene.src = Jeton['J1'].src; //Creer l'adresse 
					imgGene.name = 'J1'; // Creer le nom
				}
				else if (imgrandom == 2){
					imgGene.src = Jeton['J2'].src; //Creer l'adresse
					imgGene.name = 'J2'; // Creer le nom	
				}
				else {
					imgGene.src = Jeton['CVIDE'].src; //Creer l'adresse
					imgGene.name = 'CVIDE'; // Creer le nom
				}
		
				var TDA = document.getElementById(WhatIsNB(j)+i); //Get tout les A du tableau
				TDA.appendChild(imgGene); //ajoute l'image
		}
	}
	//retour au valeur initiales
	NBJ1 = NBJ1FIX;
	NBJ2 = NBJ2FIX;
	NBCVIDE = NBCVIDEFIX;
}

function DeleteGrille(){
	for (j=1;j<=8;j++){ //Boucle des ABCDEFGH
		for(i=1;i<=8;i=i+1){ //Boucle des 12345678
			var imgbyidd = document.getElementById('img'+WhatIsNB(j)+i);
			imgbyidd.parentNode.removeChild(imgbyidd);
		}
	}
}

function DetectAlign(cr){ //Retourne 1 si J1 aligné, 2 si J2, 0 si rien. Mettre cr a 1 pour compter les J1 et J2 
	var tempJ1 = 0;
	var tempJ2 = 0;
	nbcJ1 = 0;
	nbcJ2 = 0;
	//TEST VERTICAL
	for (j=1;j<=8;j++){ //Boucle des ABCDEFGH
		for(i=1;i<=8;i++){ //Boucle des 12345678
			var imgbyid = document.getElementById('img'+WhatIsNB(j)+i); //Recupere l'id de l'image
			if(imgbyid.name == "J1"){ //compteur de Jeton a l'aide du nom
				if(tempJ2 > 0){
					tempJ2 = 0; //Reset l'autre si plus grand que 0
				}
				tempJ1++; 
			} else if(imgbyid.name == "J2"){
				if(tempJ1 > 0){
					tempJ1 = 0;
				}
				tempJ2++;
			} else {
				var tempJ1 = 0;
				var tempJ2 = 0;
			}
			//Si un des deux compteur > 4
			if (tempJ1 >= 4){
				var tempJ1 = 0;
				var tempJ2 = 0;
				if (cr == 1){
					nbcJ1++;
				} else {
					//alert(WhatIsNB(j)+i+'-4 sont alligné !');
					return 1;
				}
			}
			if (tempJ2 >= 4){
				var tempJ1 = 0;
				var tempJ2 = 0;
				if (cr == 1){
					nbcJ2++;
				} else {
					return 2;
				}
			}
		}
		var tempJ1 = 0;
		var tempJ2 = 0;
	}
	
	//TEST HORIZONTAL, inverser i/j a imgbyid
	for (j=1;j<=8;j++){ //Boucle des ABCDEFGH
		for(i=1;i<=8;i++){ //Boucle des 12345678
			var imgbyid = document.getElementById('img'+WhatIsNB(i)+j); //Recupere l'id de l'image
			if(imgbyid.name == "J1"){ //compteur de Jeton a l'aide du nom
				if(tempJ2 > 0){
					tempJ2 = 0; //Reset l'autre si plus grand que 0
				}
				tempJ1++; 
			} else if(imgbyid.name == "J2"){
				if(tempJ1 > 0){
					tempJ1 = 0;
				}
				tempJ2++;
			} else {
				var tempJ1 = 0;
				var tempJ2 = 0;
			}
			//Si un des deux compteur > 4
			if (tempJ1 >= 4){
				var tempJ1 = 0;
				var tempJ2 = 0;
				if (cr == 1){
					nbcJ1++;
				} else {
					return 1;
				}
			}
			if (tempJ2 >= 4){
				var tempJ1 = 0;
				var tempJ2 = 0;
				if (cr == 1){
					nbcJ2++;
				} else {
					return 2;
				}
			}
		}
		var tempJ1 = 0;
		var tempJ2 = 0;
	}
	return 0;
}

function WhatIsNB(TNB){ //Retourne la lettre qui correspond au numéro
	if (TNB == 1){
		return "A";
	}
	if (TNB == 2){
		return "B";
	}
	if (TNB == 3){
		return "C";
	}
	if (TNB == 4){
		return "D";
	}
	if (TNB == 5){
		return "E";
	}
	if (TNB == 6){
		return "F";
	}
	if (TNB == 7){
		return "G";
	}
	if (TNB == 8){
		return "H";
	}

}

function WhatIsLetter(TLT){ //Retourne le numero qui correspond a la lettre
	if (TLT == "A"){
		return 1;
	}
	if (TLT == "B"){
		return 2;
	}
	if (TLT == "C"){
		return 3;
	}
	if (TLT == "D"){
		return 4;
	}
	if (TLT == "E"){
		return 5;
	}
	if (TLT == "F"){
		return 6;
	}
	if (TLT == "G"){
		return 7;
	}
	if (TLT == "H"){
		return 8;
	}
}

function SetTxtTour(TxtTourValue){
	document.getElementById("tour").innerHTML = TxtTourValue;
}

function SetTxtInfo(TxtInfoValue){
	document.getElementById("info").innerHTML = TxtInfoValue;
}

function SetTxtalignJ1(TxtalignJ1Value){
	document.getElementById("alignJ1").innerHTML = TxtalignJ1Value;
}

function SetTxtalignJ2(TxtalignJ2Value){
	document.getElementById("alignJ2").innerHTML = TxtalignJ2Value;
}

function SetTxtPointsJ1(TxtPointsJ1Value){
	document.getElementById("PointsJ1").innerHTML = TxtPointsJ1Value;
}

function SetTxtPointsJ2(TxtPointsJ2Value){
	document.getElementById("PointsJ2").innerHTML = TxtPointsJ2Value;
}

function okplay(idplay, timeplay){ //idplay pour l'id du lecteur et timeplay pour la durée en ms du son
	play(idplay); //joue le son
	setTimeout(resume(idplay), timeplay);
}
	
function play(idPlayer) {
	var player = document.querySelector('#' + idPlayer);

  if (player.paused) {
	  player.play();
  } else {
	  player.pause();	
  }
}

function resume(idPlayer) {
  var player = document.querySelector('#' + idPlayer);

  player.currentTime = 0;
  //player.pause();
}

function BadCResetL(){ //joue le son badclic et reinnitialise le tableau des lastcase
	okplay('audiobadclic', 15); //joue le son
	lastcase = ["X","0","0","0","0"];
}