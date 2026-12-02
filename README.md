# Eye and hair colour builder

Choose two alleles at 24 DNA variants and see a face drawn from the odds they give.
The [cat coat builder](https://jblanca.net/cat_coat/builder/) inspired this page. The code, texts and drawing are new.

## Run it

Open `index.html` in a browser. Or serve the folder:

    python3 -m http.server 8779 --bind 127.0.0.1

Check the model numbers:

    python3 scripts/check_model.py

## Files

| File | What it does |
|---|---|
| `js/hirisplex.js` | The three models as data: weights, allele shares, and the three weights the tool only bounds |
| `data/hirisplex_webtool_2026-12-02.csv` | The tool's IrisPlex form: 15 made-up genotypes (eye colour) |
| `data/hirisplex_hair_webtool_2026-12-02.csv` | The tool's HIrisPlex form: 102 made-up genotypes (eye colour, hair colour, hair shade) |
| `js/model.js` | Turns a genotype into probabilities and picks a category |
| `js/iris.js` | Draws one eye as SVG |
| `js/hair.js` | Draws one face: a fringe, an eyebrow and the eye |
| `js/texts.js` | The page's texts |
| `js/app.js` | The page: genotype editor, faces, panel |
| `dev/gallery.html` | 36 eyes, 12 per category, for tuning the eye drawing |
| `dev/faces.html` | 42 faces, 6 per hair look, for tuning the hair drawing |
| `scripts/check_model.py` | Refits the numbers from the tool's answers and checks them; `--write` rewrites them into `js/hirisplex.js` |

## How it works

Three models use multinomial logistic regression. They use the weights from today's HIrisPlex-S web tool.
The eye model is IrisPlex (Walsh et al. 2011). It uses six variants for blue, intermediate and brown. Brown is the reference category.
The hair colour model uses 22 variants for blond, red, brown and black. Brown is the reference category.
The hair shade model uses 22 variants to compare light against dark.

Each drawn person holds three fixed random numbers.
One picks the eye category. One picks hair colour. One picks hair shade.
When an allele changes, only the people whose number crosses the new odds change.
The button gives everyone new numbers and a new face.

The eye drawing has two layers. The stroma scatters blue light.
Melanin in front of it filters that light towards yellow.
With enough melanin, the drawing shows melanin's own brown.

For hair, keratin alone is pale yellow. Eumelanin darkens it towards black.
Pheomelanin turns it yellow, orange and red.
We choose amounts and absorptions to give the right colours. We do not use measured amounts or absorptions.
The drawing shows black hair as black, whatever the shade.
The drawing chooses shade and texture inside each category at random. These choices are not data.

## Where the numbers come from

- **Model weights.** We fitted the weights to the official [HIrisPlex-S web tool](https://hirisplex.erasmusmc.nl/). The tool does not publish them.
  On 2 December 2026, the tool answered 117 made-up genotypes.
  Its IrisPlex form answered 15 genotypes. Its HIrisPlex form answered 102.
  The two CSV files in `data/` hold these answers.
  Most genotypes vary one variant at a time from three fixed backgrounds.
  Another 38 are random genotypes. Of those, 24 use European allele shares to give realistic genotypes.
  The models are linear on the log-odds scale.
  A weighted least-squares fit on the log-odds recovers the weights.
  The fitted numbers reproduce every answer within 0.0008 for eyes and 0.0007 for hair colour and shade.
  The tool rounds to three decimals.
  We also fitted the models without the 24 realistic genotypes.
  Those fits predict the 24 genotypes within 0.0008 for eyes, 0.0015 for hair colour and 0.0009 for shade.
  The first eye fit used only the 15 IrisPlex answers.
  It differed by up to 0.007 for genotypes with two C alleles at rs16891982.
  The 117 answers fixed that.

- **Three limits.** Three weights are limits only.
  The tool returned 0 for blond and black for every genotype with N29insA (rs312262906).
  The tool returned 0 for blond for every genotype with Y152OCH (rs201326893).
  The check finds each limit. It stores the value closest to zero that still reproduces the tool.

  | Variant | Hair colour | Stored weight | Limit |
  |---|---|---|---|
  | N29insA | Blond | -8.4 | -8.3 |
  | N29insA | Black | -7.0 | -6.92 |
  | Y152OCH | Blond | 0 | 4.86 |

- **Older copies.** The tool says its numbers differ from the published IrisPlex ones after a fit on a larger database.
  Walsh et al. 2011, as quoted in the UCSD CSE185 course sheet, is up to 0.32 away from the tool.
  The HIrisPlex eye copy in [brianbhsu/eye-color](https://github.com/brianbhsu/eye-color) is up to 0.05 away.
  The check prints both.

- **Strand.** The tool names eight alleles on the other strand.
  This table shows their names here.

  | Variant | Tool allele | Allele here |
  |---|---|---|
  | rs12913832 | T | A |
  | rs1800407 | A | T |
  | rs1393350 | T | A |
  | rs885479 | T | A |
  | rs12821256 | G | C |
  | rs1042602 | T | A |
  | rs2378249 | C | G |
  | rs683 | G | C |

  A/A at rs12913832 came back 98% brown, as it should.

- **Variant name.** dbSNP has merged rs312262906 into rs796296176.
  The page keeps the name HIrisPlex uses.
  On the page, "-" is the usual allele. "A" is the inserted base.

- **Allele shares.** The page uses gnomAD v4 genome shares from about 34,000 non-Finnish Europeans.
  We read them through the Ensembl REST API, release 116, on 2 December 2026.
  These replace the shares from Meyer et al. 2021, Table 2.
  That study covered 757 Danes, Swedes and Italians.
  All 24 variants now use one source.

- **Texts.** ChatGPT drafted the texts from a fact sheet.
  We checked the facts against papers in `../sources/` and `../sources/hair/`.

The first plan used EC11 (Meyer et al. 2021), with 11 variants. Its Table S7 holds only totals, not the
prediction for each genotype, so it cannot be rebuilt.

## Sources

- Duffy D. L. et al. 2004. Interactive effects of MC1R and OCA2 on melanoma risk phenotypes. Human Molecular Genetics. doi:10.1093/hmg/ddh043
- Beaumont K. A. et al. 2007. Receptor function, dominant negative activity and phenotype correlations for MC1R variant alleles. Human Molecular Genetics. doi:10.1093/hmg/ddm177
- Sulem P. et al. 2007. Genetic determinants of hair, eye and skin pigmentation in Europeans. Nature Genetics. doi:10.1038/ng.2007.13
- Han J. et al. 2008. A genome-wide association study identifies novel alleles associated with hair color and skin pigmentation. PLoS Genetics. doi:10.1371/journal.pgen.1000074
- Walsh S. et al. 2011. IrisPlex: a sensitive DNA tool for accurate prediction of blue and brown eye colour in the absence of ancestry information. Forensic Science International: Genetics.
- Branicki W. et al. 2011. Model-based prediction of human hair color using DNA variants. Human Genetics. doi:10.1007/s00439-010-0939-8
- Ito S. and Wakamatsu K. 2011. Diversity of human hair pigmentation as studied by chemical analysis of eumelanin and pheomelanin. Journal of the European Academy of Dermatology and Venereology. doi:10.1111/j.1468-3083.2011.04278.x
- Kenny E. E. et al. 2012. Melanesian blond hair is caused by an amino acid change in TYRP1. Science. doi:10.1126/science.1217849
- Kastelic V. et al. 2013. Prediction of eye color in the Slovenian population using the IrisPlex SNPs. Croatian Medical Journal. doi:10.3325/cmj.2013.54.381
- Walsh S. et al. 2013. The HIrisPlex system for simultaneous prediction of hair and eye colour from DNA. Forensic Science International: Genetics. doi:10.1016/j.fsigen.2012.07.005
- Praetorius C. et al. 2013. A polymorphism in IRF4 affects human pigmentation through a tyrosinase-dependent MITF/TFAP2A pathway. Cell. doi:10.1016/j.cell.2013.10.022
- Guenther C. A. et al. 2014. A molecular basis for classic blond hair color in Europeans. Nature Genetics. doi:10.1038/ng.2991
- Pośpiech E. et al. 2016. Further evidence for population specific differences in the effect of DNA markers and gender on eye colour prediction in forensics. International Journal of Legal Medicine. doi:10.1007/s00414-016-1388-2
- Hysi P. G. et al. 2018. Genome-wide association meta-analysis of individuals of European ancestry identifies new loci explaining a substantial fraction of hair color variation and heritability. Nature Genetics. doi:10.1038/s41588-018-0100-5
- Morgan M. D. et al. 2018. Genome-wide study of hair colour in UK Biobank explains most of the SNP heritability. Nature Communications. doi:10.1038/s41467-018-07691-z
- Kukla-Bartoszek M. et al. 2018. Investigating the impact of age-depended hair colour darkening during childhood on DNA-based hair colour prediction with the HIrisPlex system. Forensic Science International: Genetics. doi:10.1016/j.fsigen.2018.06.007
- Meyer O. S. et al. 2020. Association between brown eye colour in rs12913832:GG individuals and SNPs in TYR, TYRP1, and SLC24A4. PLoS ONE. doi:10.1371/journal.pone.0239131
- Simcoe M. et al. 2021. Genome-wide association study in almost 195,000 individuals identifies 50 previously unidentified genetic loci for eye color. Science Advances. doi:10.1126/sciadv.abd1239
- Meyer O. S. et al. 2021. Prediction of eye colour in Scandinavians using the EyeColour 11 (EC11) SNP set. Genes. doi:10.3390/genes12060821
- Paparazzo E. et al. 2022. A new approach to broaden the range of eye colour identifiable by IrisPlex in DNA phenotyping. Scientific Reports. doi:10.1038/s41598-022-17208-w
- Salvo N. M. et al. 2023. Association between variants in the OCA2-HERC2 region and blue eye colour in HERC2 rs12913832 AA and AG individuals. Genes. doi:10.3390/genes14030698
- Brancato D. et al. 2023. Forensic DNA phenotyping: genes and genetic variants for eye color prediction. Genes. doi:10.3390/genes14081604

Copies of the open-access papers, the EC11 supplement and both model copies sit next to this repository, in `../sources/`.
Hair papers sit in `../sources/hair/`.
