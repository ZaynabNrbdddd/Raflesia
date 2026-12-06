# Telecharge les photos des fleurs depuis Wikimedia Commons (Windows).
# Depuis le dossier du projet :
#   powershell -ExecutionPolicy Bypass -File outils\telecharger-images.ps1
# Les photos deja presentes dans assets\fleurs sont conservees.

$dossier = Join-Path $PSScriptRoot '..\assets\fleurs'
# Wikimedia exige que les scripts s'identifient avec un contact (adresse e-mail)
$contact = Read-Host 'Ton adresse e-mail (demandee par Wikimedia pour identifier le script)'
$agent = "RaflesiaStudentApp/1.0 (contact: $contact) PowerShell"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$images = [ordered]@{
  'rose' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Rosa_Precious_platinum.jpg/960px-Rosa_Precious_platinum.jpg'
  'tulipe' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Tulipa_cultivar_%28red%2C_close-up%29_2018.jpg/960px-Tulipa_cultivar_%28red%2C_close-up%29_2018.jpg'
  'tournesol' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Sonnenblume_Helianthus_1.JPG/960px-Sonnenblume_Helianthus_1.JPG'
  'coquelicot' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Papaver_rhoeas_LC0050.jpg/960px-Papaver_rhoeas_LC0050.jpg'
  'lavande' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Lavandula_angustifolia_-_lavender_-_Lavendel_-_01.jpg/960px-Lavandula_angustifolia_-_lavender_-_Lavendel_-_01.jpg'
  'marguerite' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Leucanthemum_vulgare_%27Filigran%27_Flower_2200px.jpg/960px-Leucanthemum_vulgare_%27Filigran%27_Flower_2200px.jpg'
  'orchidee-papillon' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Phalaenopsis_Cultivar_White_01.jpg/960px-Phalaenopsis_Cultivar_White_01.jpg'
  'lotus' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Nelumbo_nucifera%2C_also_known_as_Indian_lotus_in_full_bloom_%28Image_2_of_6%29.jpg/960px-Nelumbo_nucifera%2C_also_known_as_Indian_lotus_in_full_bloom_%28Image_2_of_6%29.jpg'
  'rafflesia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Rafflesia_Arnoldii_Batang_Palupuah_Indonesia.jpg/960px-Rafflesia_Arnoldii_Batang_Palupuah_Indonesia.jpg'
  'edelweiss' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/CH_Leontopodium_alpinum_2.jpg/960px-CH_Leontopodium_alpinum_2.jpg'
  'protea' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Protea_cynaroides_-_Wilhelma.jpg/960px-Protea_cynaroides_-_Wilhelma.jpg'
  'strelitzia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Strelitzia_reginae_MHNT.BOT.2009.13.52.jpg/960px-Strelitzia_reginae_MHNT.BOT.2009.13.52.jpg'
  'hibiscus' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Hibiscus_rosa-sinensis_22.jpg/960px-Hibiscus_rosa-sinensis_22.jpg'
  'pivoine' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Paeonia_lactiflora_%27Jacques_Doriat%27_%28Pivoine_de_Chine%29_-_113.jpg/960px-Paeonia_lactiflora_%27Jacques_Doriat%27_%28Pivoine_de_Chine%29_-_113.jpg'
  'iris' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Iris_%C3%97_germanica_%27Before_the_Storm%27_Flower.jpg/960px-Iris_%C3%97_germanica_%27Before_the_Storm%27_Flower.jpg'
  'magnolia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Magnolia_grandiflora_-_flower_1.jpg/960px-Magnolia_grandiflora_-_flower_1.jpg'
  'cerisier-japon' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Cerisier_du_Japon_Prunus_serrulata.jpg/960px-Cerisier_du_Japon_Prunus_serrulata.jpg'
  'jacinthe' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Garden_Hyacinth_Hyacinthus_orientalis_%27Purple_Voice%27_Flower_1644px.JPG/960px-Garden_Hyacinth_Hyacinthus_orientalis_%27Purple_Voice%27_Flower_1644px.JPG'
  'passiflore' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Passiflora_caerulea_%28makro_close-up%29.jpg/960px-Passiflora_caerulea_%28makro_close-up%29.jpg'
  'arum-titan' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Corpse_flower_%2871306%29a.jpg/960px-Corpse_flower_%2871306%29a.jpg'
  'muguet' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Lelietje-van-dalen_of_meiklokje_%28Convallaria_majalis%29._14-05-2021_%28actm.%29_01.jpg/960px-Lelietje-van-dalen_of_meiklokje_%28Convallaria_majalis%29._14-05-2021_%28actm.%29_01.jpg'
  'jonquille' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Trompetnarcis-trumpet-narcissus_16-03-2025_%28d.j.b.%29.jpg_02.jpg/960px-Trompetnarcis-trumpet-narcissus_16-03-2025_%28d.j.b.%29.jpg_02.jpg'
  'perce-neige' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Galanthus_Nivalis%2C_sneeuwklokje._12-02-2024._%28d.j.b.%29.jpg/960px-Galanthus_Nivalis%2C_sneeuwklokje._12-02-2024._%28d.j.b.%29.jpg'
  'crocus' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/20230312_Crocus_vernus_02.jpg/960px-20230312_Crocus_vernus_02.jpg'
  'bleuet' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Centaurea_cyanus_or_Cornflower_in_the_gardens_of_Darjeeling_Tourist_Lodge.jpg/960px-Centaurea_cyanus_or_Cornflower_in_the_gardens_of_Darjeeling_Tourist_Lodge.jpg'
  'pissenlit' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Paardenbloem_%28Taraxacum_officinale%29_06.JPG/960px-Paardenbloem_%28Taraxacum_officinale%29_06.JPG'
  'paquerette' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Five_daisies_%28Bellis_perennis%29.jpg/960px-Five_daisies_%28Bellis_perennis%29.jpg'
  'violette' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Viola_odorata_20210226.jpg/960px-Viola_odorata_20210226.jpg'
  'pensee' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Viola_x_wittrockiana_%28Pansy%29.jpg/960px-Viola_x_wittrockiana_%28Pansy%29.jpg'
  'primevere' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Primula_vulgaris_%27rubra%27_%28Primev%C3%A8re_rouge%29_-_15.jpg/960px-Primula_vulgaris_%27rubra%27_%28Primev%C3%A8re_rouge%29_-_15.jpg'
  'myosotis' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Myosotis_sylvatica_TK_2021-05-21_8.jpg/960px-Myosotis_sylvatica_TK_2021-05-21_8.jpg'
  'lilas' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Common_Lilac_Syringa_vulgaris_%27Marechal_Foch%27_Flower.JPG/960px-Common_Lilac_Syringa_vulgaris_%27Marechal_Foch%27_Flower.JPG'
  'glycine' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Wisteria_sinensis_01.jpg/960px-Wisteria_sinensis_01.jpg'
  'camelia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Camellia_japonica_NBG.jpg/960px-Camellia_japonica_NBG.jpg'
  'rhododendron' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Bloeiwijze_Rhododendron_%28Rhododendron_ponticum%29._19-05-2026_%28d.j.b.%29.jpg/960px-Bloeiwijze_Rhododendron_%28Rhododendron_ponticum%29._19-05-2026_%28d.j.b.%29.jpg'
  'hortensia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Hydrangea_macrophylla_-_Hortensia_hydrangea.jpg/960px-Hydrangea_macrophylla_-_Hortensia_hydrangea.jpg'
  'lys-blanc' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Lilium_candidum_MHNT.BOT.2011.18.27.jpg/960px-Lilium_candidum_MHNT.BOT.2011.18.27.jpg'
  'lys-tigre' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Lilium_lancifolium-IMG_9248.jpg/960px-Lilium_lancifolium-IMG_9248.jpg'
  'amaryllis' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Amaryllis_%28Hippeastrum%29_18-01-2025._%28actm.%29_04.jpg/960px-Amaryllis_%28Hippeastrum%29_18-01-2025._%28actm.%29_04.jpg'
  'dahlia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Garden_Dahlia_flower.jpg/960px-Garden_Dahlia_flower.jpg'
  'chrysantheme' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Chrysanthemum_morifolium_08NOV.jpg/960px-Chrysanthemum_morifolium_08NOV.jpg'
  'oeillet' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Pink_carnation_crop_two.jpg/960px-Pink_carnation_crop_two.jpg'
  'gerbera' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Gerbera_%C3%97_hybrida_01.JPG/960px-Gerbera_%C3%97_hybrida_01.JPG'
  'zinnia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Zinnia_elegans_with_Bombus_01.JPG/960px-Zinnia_elegans_with_Bombus_01.JPG'
  'cosmos' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Cosmos_bipinnatus_Bl%C3%BCte-20230819-RM-123333.jpg/960px-Cosmos_bipinnatus_Bl%C3%BCte-20230819-RM-123333.jpg'
  'souci' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Ringelblume_%28Calendula_officinalis%29_Bl%C3%BCte_focus_stack-20220619-RM-165610.jpg/960px-Ringelblume_%28Calendula_officinalis%29_Bl%C3%BCte_focus_stack-20220619-RM-165610.jpg'
  'rose-d-inde' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Tagetes_erecta_30012013.jpg/960px-Tagetes_erecta_30012013.jpg'
  'capucine' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Close-up_of_Tropaeolum_majus_flowers_droplets_-20190830-RM-081005.jpg/960px-Close-up_of_Tropaeolum_majus_flowers_droplets_-20190830-RM-081005.jpg'
  'petunia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Petunia_x_hybrida.JPG/960px-Petunia_x_hybrida.JPG'
  'geranium' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Staande_geranium_Pelargonium_zonale_wit._20-06-2025._%28actm.%29_02.jpg/960px-Staande_geranium_Pelargonium_zonale_wit._20-06-2025._%28actm.%29_02.jpg'
  'begonia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Begonia_%27Saturn%27%2C_Tatton_Park.jpg/960px-Begonia_%27Saturn%27%2C_Tatton_Park.jpg'
  'fuchsia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Fuchsia_October_2014-1a.jpg/960px-Fuchsia_October_2014-1a.jpg'
  'bougainvillier' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Bougainvillea_spectabilis_01.JPG/960px-Bougainvillea_spectabilis_01.JPG'
  'frangipanier' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Plumeria_rubra_2852.jpg/960px-Plumeria_rubra_2852.jpg'
  'jasmin' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Jasminum_officinale_%282464481307%29.jpg/960px-Jasminum_officinale_%282464481307%29.jpg'
  'gardenia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Gardenia_Jasminoides_Flower.jpg/960px-Gardenia_Jasminoides_Flower.jpg'
  'nenuphar' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Nymphaea_alba_in_Duisburg.jpg/960px-Nymphaea_alba_in_Duisburg.jpg'
  'jacinthe-d-eau' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Eichhornia_crassipes_from_Maracaibo.jpg/960px-Eichhornia_crassipes_from_Maracaibo.jpg'
  'anemone' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Anemone_coronaria_focus_stack-20220320-RM-144602.jpg/960px-Anemone_coronaria_focus_stack-20220320-RM-144602.jpg'
  'renoncule' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Persian_Buttercup_01.jpg/960px-Persian_Buttercup_01.jpg'
  'bouton-d-or' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Renoncule_%C3%A2cre_%28Ranunculus_acris%29.jpg/960px-Renoncule_%C3%A2cre_%28Ranunculus_acris%29.jpg'
  'digitale' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Digitalis_purpurea_-_Purple_Foxglove_-_Roter_Fingerhut_-_Hesse_-_Germany_-_04.jpg/960px-Digitalis_purpurea_-_Purple_Foxglove_-_Roter_Fingerhut_-_Hesse_-_Germany_-_04.jpg'
  'lupin' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Lupinus_polyphyllus_UA_2015_G5.jpg/960px-Lupinus_polyphyllus_UA_2015_G5.jpg'
  'delphinium' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Delphinium_elatum-20200616-RM-080831.jpg/960px-Delphinium_elatum-20200616-RM-080831.jpg'
  'ancolie' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Akeleibl%C3%BCte_%28Aquilegia_vulgaris%29-20220508-RM-112027.jpg/960px-Akeleibl%C3%BCte_%28Aquilegia_vulgaris%29-20220508-RM-112027.jpg'
  'campanule' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Campanula_rotundifolia_LC0321.jpg/960px-Campanula_rotundifolia_LC0321.jpg'
  'gentiane' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Gentiana_acaulis_%28stemless_gentian%29.jpg/960px-Gentiana_acaulis_%28stemless_gentian%29.jpg'
  'cirse' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Mooie_bloeiwijze_van_een_Speerdistel_%28Cirsium_vulgare%29_03.jpg/960px-Mooie_bloeiwijze_van_een_Speerdistel_%28Cirsium_vulgare%29_03.jpg'
  'bruyere' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Calluna_vulgaris_RF.jpg/960px-Calluna_vulgaris_RF.jpg'
  'ajonc' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Ulex_europaeus.003_-_Zapateira.JPG/960px-Ulex_europaeus.003_-_Zapateira.JPG'
  'genet' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Cytisus_scoparius_Wellington.jpg/960px-Cytisus_scoparius_Wellington.jpg'
  'mimosa' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Acacia_dealbata_flowers.jpg/960px-Acacia_dealbata_flowers.jpg'
  'aubepine' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Wei%C3%9Fdornbl%C3%BCte_Crataegus_monogyna_-20220509-RM-104145.jpg/960px-Wei%C3%9Fdornbl%C3%BCte_Crataegus_monogyna_-20220509-RM-104145.jpg'
  'sureau' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Elder_flowers%2C_Sambucus_nigra_-_geograph.org.uk_-_5006459.jpg/960px-Elder_flowers%2C_Sambucus_nigra_-_geograph.org.uk_-_5006459.jpg'
  'trefle' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Trifolium_pratense_RF.jpg/960px-Trifolium_pratense_RF.jpg'
  'ophrys-abeille' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/Ophrys_apifera_Bienen-Ragwurz_2014.jpg/960px-Ophrys_apifera_Bienen-Ragwurz_2014.jpg'
  'sabot-de-venus' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Vrouwenschoentje_-_lady%27s_slipper_-_Cypripedium_calceolus_3.jpg/960px-Vrouwenschoentje_-_lady%27s_slipper_-_Cypripedium_calceolus_3.jpg'
  'vanille' = 'https://upload.wikimedia.org/wikipedia/commons/4/40/Vanilla_planifolia_1.jpg'
  'cattleya' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Cattleya_Beaumesnil_Parme_1001_Orchids.jpg/960px-Cattleya_Beaumesnil_Parme_1001_Orchids.jpg'
  'heliconia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Heliconia_Rostrata_-_72.jpg/960px-Heliconia_Rostrata_-_72.jpg'
  'anthurium' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Anthurium_%28Flamingoplant%29_12-08-2019_%28actm%29_01.jpg/960px-Anthurium_%28Flamingoplant%29_12-08-2019_%28actm%29_01.jpg'
  'canna' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Canna-indica-Sitia-Crete-Greece.jpg/960px-Canna-indica-Sitia-Crete-Greece.jpg'
  'agapanthe' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Agapanthus_praecox_Snow_White._03-08-2024_%28d.j.b.%29.jpg/960px-Agapanthus_praecox_Snow_White._03-08-2024_%28d.j.b.%29.jpg'
  'clivia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Clivia_FR_2013.jpg/960px-Clivia_FR_2013.jpg'
  'freesia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Freesia_February_2013-1.jpg/960px-Freesia_February_2013-1.jpg'
  'glaieul' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Gladiolus_red_02.jpg/960px-Gladiolus_red_02.jpg'
  'echinacee' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Echinacea_purpurea%2C_Jard%C3%ADn_Bot%C3%A1nico%2C_M%C3%BAnich%2C_Alemania%2C_2013-09-08%2C_DD_01.jpg/960px-Echinacea_purpurea%2C_Jard%C3%ADn_Bot%C3%A1nico%2C_M%C3%BAnich%2C_Alemania%2C_2013-09-08%2C_DD_01.jpg'
  'rudbeckia' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/%22Rudbeckia_hirta%22_Black-eyed_Susan_Gibberd_Garden_Essex_England_%28cropped%29.JPG/960px-%22Rudbeckia_hirta%22_Black-eyed_Susan_Gibberd_Garden_Essex_England_%28cropped%29.JPG'
  'aster' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Aster_amellus_RF.jpg/960px-Aster_amellus_RF.jpg'
  'colchique' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Colchicum_autumnale_Pilat.jpg/960px-Colchicum_autumnale_Pilat.jpg'
  'cyclamen' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Cyclamen_persicum_7.jpg/960px-Cyclamen_persicum_7.jpg'
  'rose-de-noel' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Bloem_van_een_kerstroos_%28Helleborus_niger%29_16-12-2021._%28d.j.b%29_02.jpg/960px-Bloem_van_een_kerstroos_%28Helleborus_niger%29_16-12-2021._%28d.j.b%29_02.jpg'
  'rose-tremiere' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Alcea_rosea_2025_G1.jpg/960px-Alcea_rosea_2025_G1.jpg'
  'pavot-californie' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/California_Poppy_Eschscholzia_californica_%27Purple_Gleam%27_Flower.JPG/960px-California_Poppy_Eschscholzia_californica_%27Purple_Gleam%27_Flower.JPG'
  'pavot-bleu' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Meconopsis_betonicifolia_01%28js%29.jpg/960px-Meconopsis_betonicifolia_01%28js%29.jpg'
  'reine-de-la-nuit' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Selenicereus_grandiflorus_Rich_Hoyer.JPG/960px-Selenicereus_grandiflorus_Rich_Hoyer.JPG'
  'orchidee-singe' = 'https://upload.wikimedia.org/wikipedia/commons/5/5a/15.Dracula_simia%2C_the_Monkey_Face_Orchid_%2810957423336%29.jpg'
  'tulipier' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Liriodendron_tulipifera_JPG5a.jpg/960px-Liriodendron_tulipifera_JPG5a.jpg'
  'puya' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Puya_raimondii_h%C3%A1bito.jpg/960px-Puya_raimondii_h%C3%A1bito.jpg'
  'nigelle' = 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Nigella_damascena_2012.jpg/960px-Nigella_damascena_2012.jpg'
}
$ok = 0; $echecs = @()
foreach ($id in $images.Keys) {
  $cible = Join-Path $dossier "$id.jpg"
  if (Test-Path $cible) { continue }
  $reussi = $false
  # Jusqu'a 4 essais, avec une pause de plus en plus longue si Wikimedia refuse
  for ($essai = 1; $essai -le 4 -and -not $reussi; $essai++) {
    try {
      Invoke-WebRequest -Uri $images[$id] -OutFile $cible -UserAgent $agent -UseBasicParsing
      Write-Host "ok : $id"; $ok++; $reussi = $true
    } catch {
      if (Test-Path $cible) { Remove-Item $cible }
      $attente = 30 * $essai
      Write-Host "refus pour $id (essai $essai) : $($_.Exception.Message)"
      if ($essai -lt 4) { Write-Host "  pause de $attente secondes..."; Start-Sleep -Seconds $attente }
    }
  }
  if (-not $reussi) { $echecs += $id }
  Start-Sleep -Seconds 4
}
Write-Host "Termine : $ok photo(s) telechargee(s)."
if ($echecs.Count -gt 0) { Write-Host "A relancer plus tard : $($echecs -join ', ')" }
