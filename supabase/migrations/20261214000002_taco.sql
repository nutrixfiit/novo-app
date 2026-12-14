-- Base TACO 4ª edição (NEPA/UNICAMP, 2011): 597 alimentos.
-- Valores lidos de github.com/IgorFZ/taco-br (commit 135d9e5, data/taco4.json, extraído do PDF oficial).
-- Tags, estado e liberação para o gerador vêm de scripts/gerar_seed_taco.py (mesma regra do arquivo de seed).
create extension if not exists http with schema extensions;

with fonte as (
  select (extensions.http_get('https://raw.githubusercontent.com/IgorFZ/taco-br/135d9e5dae749ffd6ced72f377826a1ba5a9cbe0/data/taco4.json')).content::jsonb as j
), itens as (
  select a from fonte, jsonb_array_elements(j -> 'alimentos') a
)
insert into public.alimentos (fonte, codigo_fonte, nome, grupo, estado, kcal, proteina_g, carboidrato_g, gordura_g, fibra_g, sodio_mg, micronutrientes, ativo_no_plano)
select 'TACO', a ->> 'id', a ->> 'descricao', a ->> 'grupo', 'pronto',
  coalesce((a #>> '{composicao_centesimal,energia_kcal}')::numeric, 0),
  coalesce((a #>> '{composicao_centesimal,proteina_g}')::numeric, 0),
  coalesce((a #>> '{composicao_centesimal,carboidrato_g}')::numeric, 0),
  coalesce((a #>> '{composicao_centesimal,lipideos_g}')::numeric, 0),
  coalesce((a #>> '{composicao_centesimal,fibra_alimentar_g}')::numeric, 0),
  (a #>> '{minerais,sodio_mg}')::numeric,
  jsonb_build_object('minerais', coalesce(a -> 'minerais', '{}'), 'vitaminas', coalesce(a -> 'vitaminas', '{}')),
  true
from itens
on conflict (fonte, codigo_fonte) do nothing;

update public.alimentos al set tags = m.tags::text[]
from (values
('{alcool}','{472}'),
('{alcool,gluten}','{474}'),
('{amendoim}','{557,558,579,580}'),
('{aveia}','{7}'),
('{aveia,gluten}','{24,48}'),
('{carne,gluten,origem_animal}','{55,56,386,389,390,440,441,442}'),
('{carne,origem_animal}','{323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,387,388,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,443,444,445,502,529,536,537,538,540,541,547}'),
('{castanhas}','{587,588,589,590,591,592,593,594,595,596,597}'),
('{castanhas,lactose,leite,origem_animal}','{496}'),
('{frutos_do_mar,origem_animal}','{284,285,286,287,525,531,554}'),
('{gluten}','{8,9,10,11,12,13,14,15,16,17,18,32,34,35,37,38,39,40,50,51,52,53,54,59,60,63,542}'),
('{gluten,lactose,leite,origem_animal}','{57,58}'),
('{gluten,origem_animal,ovo}','{41}'),
('{gluten,origem_animal,peixe}','{281,299,306}'),
('{gluten,soja}','{49}'),
('{lactose,leite,origem_animal}','{20,261,262,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,495,497,501,522,551}'),
('{lactose,leite,origem_animal,ovo}','{140,141,484}'),
('{origem_animal}','{504,505,507,515}'),
('{origem_animal,ovo}','{485,486,487,488,489,490,509,524,545}'),
('{origem_animal,peixe}','{273,274,275,276,277,278,279,280,282,283,288,289,290,291,292,293,294,295,296,297,298,300,301,302,303,304,305,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322}'),
('{soja}','{61,272,518,581,582,583,584}')
) as m(tags, codigos), unnest(m.codigos::int[]) c
where al.fonte = 'TACO' and al.codigo_fonte = c::text and m.tags::text[] is not null
  and al.tags = '{}';

update public.alimentos set estado = 'cru' where fonte = 'TACO' and codigo_fonte::int = any('{2,4,6,7,19,38,40,41,42,43,44,55,57,59,65,66,67,69,71,73,74,75,76,77,78,79,80,81,82,83,84,87,89,92,96,98,101,103,104,105,107,108,110,111,113,115,117,119,121,125,126,127,128,130,133,134,135,137,141,142,143,144,145,147,148,149,150,152,153,155,156,157,162,163,164,166,169,172,174,175,177,178,179,180,181,182,183,184,186,189,190,191,192,194,196,197,200,201,203,204,205,206,207,208,210,212,214,216,220,221,222,223,225,226,228,229,231,232,235,236,237,238,239,240,241,242,243,244,246,247,249,250,251,253,254,256,257,275,278,279,283,285,288,291,292,296,298,302,304,307,310,312,314,316,321,322,327,329,330,333,334,336,339,341,343,345,348,350,352,354,355,357,360,362,364,366,367,369,372,373,375,376,379,380,382,385,387,391,394,397,399,400,402,405,407,409,412,414,415,418,421,426,427,431,433,434,436,437,441,444,485,489,557,562,564,566,568,570,572,574,575,576,578,585,589,590,591,592,597}'::int[]);
update public.alimentos set estado = 'cozido' where fonte = 'TACO' and codigo_fonte::int = any('{1,3,5,37,47,56,58,60,62,64,68,70,72,85,86,88,90,91,93,95,97,100,102,106,109,112,116,118,120,129,132,136,140,151,273,274,276,280,281,282,284,286,287,289,290,293,294,297,299,300,301,303,305,306,308,311,313,315,317,318,320,326,328,332,335,337,338,340,342,344,346,347,349,351,353,356,358,359,361,363,365,368,370,371,374,377,378,381,383,384,386,388,389,390,392,393,395,396,398,401,403,404,406,408,410,411,413,416,417,419,420,422,423,425,428,429,430,432,435,440,442,445,486,487,488,490,533,546,561,563,565,567,569,571,573,577,595,596}'::int[]);
update public.alimentos set ativo_no_plano = false where fonte = 'TACO' and codigo_fonte::int = any('{450,457,458,472,474,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,591}'::int[]);

drop extension http;
