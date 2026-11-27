import type { Charge, Contract, Maintenance, Owner, Property, Tenant } from './types'

// Curated Unsplash sets (IDs verificados, reused from realestate). Determinístico por seed.
const IMG: Record<string, string[]> = {
  property: ['1568605114967-8130f3a36994','1564013799919-ab600027ffc6','1512917774080-9991f1c4c750','1502672260266-1c1ef2d93688','1493809842364-78817add7ffb','1505691938895-1758d7feb511','1522708323590-d24dbb6b0267','1560448204-e02f11c3d0e2','1560185007-cde436f6a4d0','1570129477492-45c003edd2be','1480074568708-e7b720bb3f09','1484154218962-a197022b5858'],
  people: ['1500648767791-00dcc994a43e','1494790108377-be9c29b29330','1507003211169-0a1dd7228f2d','1438761681033-6461ffad8d80','1633332755192-727a05c4013d','1573496359142-b8d87734a5a2'],
  city: ['1477959858617-67f85cf4f1df','1496568816309-51d7c20e3b21','1480714378408-67cf0d13bc1b'],
}
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h }
function imgCategory(seed: string): string {
  const s = seed.toLowerCase()
  if (/agent|client|user|person|team|member|author|testi|review|avatar|profile|staff/.test(s)) return 'people'
  if (/hero|city|skyline|neighbor|hood|bairro|location/.test(s)) return 'city'
  return 'property'
}
function unsplash(id: string, w: number, h: number): string { return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format` }
/** Photo URL for a property gallery image (deterministic via slug + index). */
export function photoUrl(slug: string, i: number, w = 800, h = 600): string {
  const ids = IMG[imgCategory(slug)] ?? IMG.property
  return unsplash(ids[imgHash(`${slug}-${i}`) % ids.length], w, h)
}

const AMEN = {
  pool: 'pool', gym: 'gym', garden: 'garden', balcony: 'balcony', barbecue: 'barbecue',
  furnished: 'furnished', security: 'security', elevator: 'elevator', petFriendly: 'petFriendly',
  playground: 'playground', concierge: 'concierge', acClimate: 'acClimate', laundry: 'laundry',
}

// ---- Owners (proprietários) -------------------------------------------------

export const OWNERS: Owner[] = [
  { id: 1, name: 'Antônio Vasconcelos', email: 'antonio.v@email.com', phone: '+55 11 99700-3001', feePct: 10, bank: 'Itaú • Ag 0123 / CC 45678-9' },
  { id: 2, name: 'Helena Cardoso', email: 'helena.c@email.com', phone: '+55 11 99700-3002', feePct: 8, bank: 'Bradesco • Ag 4567 / CC 12345-6' },
  { id: 3, name: 'Construtora Marília Ltda', email: 'financeiro@marilia.com', phone: '+55 11 99700-3003', feePct: 12, bank: 'Santander • Ag 7788 / CC 99887-7' },
  { id: 4, name: 'Roberto Almeida', email: 'roberto.a@email.com', phone: '+55 11 99700-3004', feePct: 10, bank: 'Banco do Brasil • Ag 1100 / CC 33445-5' },
  { id: 5, name: 'Sônia Tavares', email: 'sonia.t@email.com', phone: '+55 11 99700-3005', feePct: 9, bank: 'Nubank • CC 0099887-1' },
  { id: 6, name: 'Família Nakamura', email: 'nakamura@email.com', phone: '+55 11 99700-3006', feePct: 10, bank: 'Itaú • Ag 0890 / CC 55667-8' },
  { id: 7, name: 'Patrimonial Sul S.A.', email: 'locacao@patsul.com', phone: '+55 11 99700-3007', feePct: 12, bank: 'Caixa • Ag 0345 / CC 77889-0' },
  { id: 8, name: 'Marcelo Pires', email: 'marcelo.p@email.com', phone: '+55 11 99700-3008', feePct: 8, bank: 'Inter • CC 1122334-5' },
  { id: 9, name: 'Lúcia Fontes', email: 'lucia.f@email.com', phone: '+55 11 99700-3009', feePct: 10, bank: 'Bradesco • Ag 2233 / CC 44556-6' },
  { id: 10, name: 'Eduardo Brandão', email: 'eduardo.b@email.com', phone: '+55 11 99700-3010', feePct: 11, bank: 'Santander • Ag 5566 / CC 66778-8' },
]

// ---- Properties (imóveis) ---------------------------------------------------
// status: disponivel | alugado | manutencao | reservado

interface RawProp {
  slug: string; title: string; type: Property['type']; status: Property['status']
  rent: number; condo: number; iptu: number; beds: number; baths: number; park: number; area: number
  address: string; neighborhood: string; city: string; description: string
  amenities: string[]; photos: number; ownerId: number; featured: boolean; createdAt: string
}

const RAW: RawProp[] = [
  { slug: 'apto-vila-mariana-2q', title: 'Apartamento 2 quartos na Vila Mariana', type: 'apartamento', status: 'alugado', rent: 4200, condo: 780, iptu: 120, beds: 2, baths: 1, park: 1, area: 68, address: 'Rua Domingos de Morais, 980', neighborhood: 'Vila Mariana', city: 'São Paulo', description: 'Apartamento mobiliado a 300m do metrô, ideal para quem busca praticidade e boa localização.', amenities: [AMEN.furnished, AMEN.elevator, AMEN.laundry, AMEN.petFriendly], photos: 4, ownerId: 1, featured: true, createdAt: '2025-08-12' },
  { slug: 'apto-pinheiros-3q', title: 'Apartamento moderno em Pinheiros', type: 'apartamento', status: 'alugado', rent: 6800, condo: 1450, iptu: 340, beds: 3, baths: 2, park: 2, area: 110, address: 'Rua dos Pinheiros, 540', neighborhood: 'Pinheiros', city: 'São Paulo', description: 'Apartamento reformado com varanda gourmet, condomínio com lazer completo e portaria 24h.', amenities: [AMEN.balcony, AMEN.gym, AMEN.pool, AMEN.elevator, AMEN.concierge], photos: 5, ownerId: 2, featured: true, createdAt: '2025-06-20' },
  { slug: 'casa-perdizes-vila', title: 'Casa de vila em Perdizes', type: 'casa', status: 'alugado', rent: 8500, condo: 0, iptu: 280, beds: 3, baths: 3, park: 2, area: 210, address: 'Rua Cardoso de Almeida, 1100', neighborhood: 'Perdizes', city: 'São Paulo', description: 'Charmosa casa de vila com quintal e churrasqueira, em rua arborizada e tranquila.', amenities: [AMEN.garden, AMEN.barbecue, AMEN.petFriendly], photos: 4, ownerId: 4, featured: true, createdAt: '2025-07-03' },
  { slug: 'sala-faria-lima', title: 'Sala comercial na Faria Lima', type: 'comercial', status: 'alugado', rent: 12500, condo: 3200, iptu: 620, beds: 0, baths: 2, park: 3, area: 180, address: 'Av. Brigadeiro Faria Lima, 3400', neighborhood: 'Itaim Bibi', city: 'São Paulo', description: 'Conjunto comercial em torre AAA, piso elevado, ar-condicionado central e vista panorâmica.', amenities: [AMEN.acClimate, AMEN.elevator, AMEN.security, AMEN.concierge], photos: 4, ownerId: 3, featured: true, createdAt: '2025-05-08' },
  { slug: 'studio-brooklin', title: 'Studio compacto no Brooklin', type: 'apartamento', status: 'alugado', rent: 3100, condo: 540, iptu: 90, beds: 1, baths: 1, park: 1, area: 38, address: 'Rua Nova York, 460', neighborhood: 'Brooklin', city: 'São Paulo', description: 'Studio mobiliado em prédio com coworking e academia. Perfeito para profissionais.', amenities: [AMEN.furnished, AMEN.gym, AMEN.elevator, AMEN.laundry], photos: 4, ownerId: 5, featured: false, createdAt: '2025-09-20' },
  { slug: 'apto-tatuape-2q', title: 'Apartamento 2 dormitórios no Tatuapé', type: 'apartamento', status: 'alugado', rent: 2900, condo: 620, iptu: 110, beds: 2, baths: 2, park: 1, area: 62, address: 'Rua Tuiuti, 850', neighborhood: 'Tatuapé', city: 'São Paulo', description: 'Apartamento com plantas inteligentes e lazer completo. Ótima localização perto do metrô.', amenities: [AMEN.gym, AMEN.pool, AMEN.playground, AMEN.elevator], photos: 4, ownerId: 6, featured: false, createdAt: '2025-10-15' },
  { slug: 'casa-granja-viana', title: 'Casa em condomínio na Granja Viana', type: 'casa', status: 'alugado', rent: 9800, condo: 980, iptu: 460, beds: 4, baths: 4, park: 4, area: 340, address: 'Estrada do Capuava, 4500', neighborhood: 'Granja Viana', city: 'Cotia', description: 'Casa térrea cercada por verde, com piscina e amplo living. Condomínio com clube e segurança.', amenities: [AMEN.pool, AMEN.garden, AMEN.barbecue, AMEN.security, AMEN.playground], photos: 5, ownerId: 7, featured: true, createdAt: '2025-04-22' },
  { slug: 'apto-moema-cobertura', title: 'Cobertura duplex em Moema', type: 'apartamento', status: 'alugado', rent: 14500, condo: 2600, iptu: 680, beds: 4, baths: 5, park: 4, area: 290, address: 'Alameda dos Maracatins, 1500', neighborhood: 'Moema', city: 'São Paulo', description: 'Cobertura com terraço, piscina privativa e vista para o parque. Lazer de clube no condomínio.', amenities: [AMEN.pool, AMEN.gym, AMEN.balcony, AMEN.barbecue, AMEN.concierge, AMEN.elevator], photos: 5, ownerId: 8, featured: true, createdAt: '2025-03-30' },
  { slug: 'loja-centro', title: 'Loja de rua no Centro', type: 'comercial', status: 'alugado', rent: 6500, condo: 0, iptu: 350, beds: 0, baths: 1, park: 0, area: 95, address: 'Rua 25 de Março, 1000', neighborhood: 'Centro', city: 'São Paulo', description: 'Loja com grande vitrine em região de alto fluxo. Excelente para varejo e franquias.', amenities: [AMEN.security], photos: 3, ownerId: 3, featured: false, createdAt: '2025-06-06' },
  { slug: 'apto-higienopolis-classico', title: 'Apartamento clássico em Higienópolis', type: 'apartamento', status: 'alugado', rent: 7200, condo: 1900, iptu: 420, beds: 3, baths: 3, park: 2, area: 165, address: 'Av. Higienópolis, 600', neighborhood: 'Higienópolis', city: 'São Paulo', description: 'Apartamento amplo em edifício tradicional, com hall social e dependências completas.', amenities: [AMEN.elevator, AMEN.concierge, AMEN.balcony], photos: 4, ownerId: 9, featured: false, createdAt: '2025-02-18' },
  { slug: 'apto-itaim-garden', title: 'Garden no Itaim Bibi', type: 'apartamento', status: 'alugado', rent: 9200, condo: 2100, iptu: 540, beds: 3, baths: 4, park: 3, area: 185, address: 'Rua João Cachoeira, 700', neighborhood: 'Itaim Bibi', city: 'São Paulo', description: 'Garden com quintal privativo e churrasqueira, em condomínio boutique com lazer completo.', amenities: [AMEN.garden, AMEN.barbecue, AMEN.gym, AMEN.pool, AMEN.concierge], photos: 5, ownerId: 10, featured: true, createdAt: '2025-05-22' },
  { slug: 'galpao-barra-funda', title: 'Galpão logístico na Barra Funda', type: 'comercial', status: 'alugado', rent: 28000, condo: 0, iptu: 1100, beds: 0, baths: 3, park: 8, area: 1200, address: 'Rua Sousa Lima, 320', neighborhood: 'Barra Funda', city: 'São Paulo', description: 'Galpão com pé-direito alto, doca de carga e escritório administrativo. Fácil acesso às marginais.', amenities: [AMEN.security, AMEN.acClimate], photos: 3, ownerId: 7, featured: false, createdAt: '2025-01-05' },
  { slug: 'apto-vila-mariana-1q', title: 'Apartamento 1 quarto na Vila Mariana', type: 'apartamento', status: 'disponivel', rent: 2600, condo: 560, iptu: 80, beds: 1, baths: 1, park: 1, area: 42, address: 'Rua Sena Madureira, 320', neighborhood: 'Vila Mariana', city: 'São Paulo', description: 'Apartamento compacto e bem distribuído, próximo ao metrô e à área hospitalar.', amenities: [AMEN.elevator, AMEN.laundry], photos: 4, ownerId: 1, featured: true, createdAt: '2026-04-10' },
  { slug: 'casa-saude-3q', title: 'Casa térrea na Saúde', type: 'casa', status: 'disponivel', rent: 5400, condo: 0, iptu: 220, beds: 3, baths: 2, park: 2, area: 160, address: 'Rua Bartira, 410', neighborhood: 'Saúde', city: 'São Paulo', description: 'Casa térrea reformada com quintal amplo, ideal para famílias com pets.', amenities: [AMEN.garden, AMEN.barbecue, AMEN.petFriendly], photos: 4, ownerId: 4, featured: true, createdAt: '2026-04-18' },
  { slug: 'apto-pinheiros-studio', title: 'Studio em Pinheiros', type: 'apartamento', status: 'disponivel', rent: 3400, condo: 620, iptu: 100, beds: 1, baths: 1, park: 0, area: 36, address: 'Rua Teodoro Sampaio, 1200', neighborhood: 'Pinheiros', city: 'São Paulo', description: 'Studio moderno em região boêmia, próximo a bares, restaurantes e ao metrô Fradique.', amenities: [AMEN.furnished, AMEN.gym, AMEN.elevator], photos: 4, ownerId: 2, featured: true, createdAt: '2026-05-02' },
  { slug: 'sala-berrini', title: 'Sala comercial na Berrini', type: 'comercial', status: 'disponivel', rent: 9800, condo: 2400, iptu: 480, beds: 0, baths: 2, park: 2, area: 140, address: 'Av. Eng. Luís Carlos Berrini, 1500', neighborhood: 'Brooklin', city: 'São Paulo', description: 'Laje corporativa com infraestrutura completa em polo empresarial consolidado.', amenities: [AMEN.acClimate, AMEN.elevator, AMEN.concierge, AMEN.security], photos: 3, ownerId: 3, featured: false, createdAt: '2026-05-08' },
  { slug: 'apto-santana-3q', title: 'Apartamento 3 quartos em Santana', type: 'apartamento', status: 'disponivel', rent: 4100, condo: 890, iptu: 160, beds: 3, baths: 2, park: 2, area: 96, address: 'Rua Voluntários da Pátria, 2400', neighborhood: 'Santana', city: 'São Paulo', description: 'Apartamento espaçoso na zona norte, próximo ao metrô e ao Parque da Juventude.', amenities: [AMEN.pool, AMEN.gym, AMEN.playground, AMEN.elevator], photos: 4, ownerId: 6, featured: false, createdAt: '2026-05-12' },
  { slug: 'casa-morumbi-piscina', title: 'Casa com piscina no Morumbi', type: 'casa', status: 'reservado', rent: 13500, condo: 0, iptu: 720, beds: 4, baths: 4, park: 3, area: 380, address: 'Rua Dr. Flávio Américo Maurano, 210', neighborhood: 'Morumbi', city: 'São Paulo', description: 'Casa em rua tranquila com amplo jardim, piscina e espaço gourmet. Suíte master com closet.', amenities: [AMEN.pool, AMEN.garden, AMEN.barbecue, AMEN.petFriendly, AMEN.security], photos: 5, ownerId: 8, featured: true, createdAt: '2026-04-28' },
  { slug: 'apto-bela-vista-2q', title: 'Apartamento na Bela Vista', type: 'apartamento', status: 'reservado', rent: 3600, condo: 700, iptu: 130, beds: 2, baths: 1, park: 1, area: 70, address: 'Rua Maestro Cardim, 800', neighborhood: 'Bela Vista', city: 'São Paulo', description: 'Apartamento central, próximo à Avenida Paulista e a diversos hospitais e faculdades.', amenities: [AMEN.elevator, AMEN.laundry, AMEN.concierge], photos: 4, ownerId: 9, featured: false, createdAt: '2026-05-15' },
  { slug: 'apto-tatuape-manut', title: 'Apartamento em reforma no Tatuapé', type: 'apartamento', status: 'manutencao', rent: 3300, condo: 640, iptu: 120, beds: 2, baths: 2, park: 1, area: 66, address: 'Rua Apucarana, 540', neighborhood: 'Tatuapé', city: 'São Paulo', description: 'Apartamento em reforma de pintura e hidráulica, disponível em breve para locação.', amenities: [AMEN.elevator, AMEN.gym], photos: 4, ownerId: 6, featured: false, createdAt: '2026-03-20' },
  { slug: 'casa-vila-madalena', title: 'Casa charmosa na Vila Madalena', type: 'casa', status: 'manutencao', rent: 9200, condo: 0, iptu: 380, beds: 3, baths: 3, park: 2, area: 230, address: 'Rua Aspicuelta, 600', neighborhood: 'Vila Madalena', city: 'São Paulo', description: 'Casa em obra de telhado e elétrica, em bairro vibrante repleto de cultura e gastronomia.', amenities: [AMEN.garden, AMEN.barbecue, AMEN.petFriendly], photos: 4, ownerId: 10, featured: false, createdAt: '2026-02-10' },
  { slug: 'apto-campo-belo-3q', title: 'Apartamento no Campo Belo', type: 'apartamento', status: 'disponivel', rent: 5200, condo: 1100, iptu: 240, beds: 3, baths: 2, park: 2, area: 102, address: 'Av. Vereador José Diniz, 3300', neighborhood: 'Campo Belo', city: 'São Paulo', description: 'Apartamento bem localizado, próximo ao aeroporto de Congonhas e a parques.', amenities: [AMEN.pool, AMEN.gym, AMEN.elevator, AMEN.concierge], photos: 4, ownerId: 5, featured: true, createdAt: '2026-05-20' },
  { slug: 'loja-vila-mariana', title: 'Loja na Vila Mariana', type: 'comercial', status: 'disponivel', rent: 5800, condo: 0, iptu: 300, beds: 0, baths: 1, park: 1, area: 80, address: 'Rua Vergueiro, 3000', neighborhood: 'Vila Mariana', city: 'São Paulo', description: 'Ponto comercial em avenida movimentada, ideal para serviços e alimentação.', amenities: [AMEN.security, AMEN.acClimate], photos: 3, ownerId: 1, featured: false, createdAt: '2026-05-22' },
  { slug: 'apto-perdizes-2q', title: 'Apartamento 2 quartos em Perdizes', type: 'apartamento', status: 'disponivel', rent: 4600, condo: 950, iptu: 200, beds: 2, baths: 2, park: 1, area: 78, address: 'Rua Apinajés, 1300', neighborhood: 'Perdizes', city: 'São Paulo', description: 'Apartamento claro e arejado, próximo à PUC e ao Allianz Parque.', amenities: [AMEN.gym, AMEN.elevator, AMEN.laundry, AMEN.petFriendly], photos: 4, ownerId: 4, featured: false, createdAt: '2026-05-25' },
]

export const PROPERTIES: Property[] = RAW.map((r, i) => ({
  id: i + 1,
  slug: r.slug,
  title: r.title,
  type: r.type,
  status: r.status,
  rent: r.rent,
  condo: r.condo,
  iptu: r.iptu,
  bedrooms: r.beds,
  bathrooms: r.baths,
  parking: r.park,
  area: r.area,
  address: r.address,
  neighborhood: r.neighborhood,
  city: r.city,
  state: 'SP',
  description: r.description,
  amenities: r.amenities,
  photos: r.photos,
  ownerId: r.ownerId,
  featured: r.featured,
  createdAt: r.createdAt,
}))

// ---- Tenants (inquilinos) ---------------------------------------------------

export const TENANTS: Tenant[] = [
  { id: 1, name: 'João Pereira', email: 'joao.pereira@email.com', phone: '+55 11 99100-2001', document: '123.456.789-01', contractId: 1, since: '2025-08-15' },
  { id: 2, name: 'Fernanda Lima', email: 'fernanda.lima@email.com', phone: '+55 11 99100-2002', document: '234.567.890-12', contractId: 2, since: '2025-06-25' },
  { id: 3, name: 'Marcos Andrade', email: 'marcos.andrade@email.com', phone: '+55 11 99100-2003', document: '345.678.901-23', contractId: 3, since: '2025-07-10' },
  { id: 4, name: 'Tech Solutions Ltda', email: 'contato@techsolutions.com', phone: '+55 11 99100-2004', document: '12.345.678/0001-90', contractId: 4, since: '2025-05-12' },
  { id: 5, name: 'Patrícia Gomes', email: 'patricia.gomes@email.com', phone: '+55 11 99100-2005', document: '456.789.012-34', contractId: 5, since: '2025-09-25' },
  { id: 6, name: 'Ricardo Souza', email: 'ricardo.souza@email.com', phone: '+55 11 99100-2006', document: '567.890.123-45', contractId: 6, since: '2025-10-20' },
  { id: 7, name: 'Aline Martins', email: 'aline.martins@email.com', phone: '+55 11 99100-2007', document: '678.901.234-56', contractId: 7, since: '2025-04-28' },
  { id: 8, name: 'Bruno Carvalho', email: 'bruno.carvalho@email.com', phone: '+55 11 99100-2008', document: '789.012.345-67', contractId: 8, since: '2025-04-05' },
  { id: 9, name: 'Camila Rocha', email: 'camila.rocha@email.com', phone: '+55 11 99100-2009', document: '890.123.456-78', contractId: 9, since: '2025-06-12' },
  { id: 10, name: 'Eduardo Nunes', email: 'eduardo.nunes@email.com', phone: '+55 11 99100-2010', document: '901.234.567-89', contractId: 10, since: '2025-02-22' },
  { id: 11, name: 'Comércio Lima ME', email: 'lima@comerciolima.com', phone: '+55 11 99100-2011', document: '98.765.432/0001-10', contractId: 11, since: '2025-06-10' },
  { id: 12, name: 'Tatiane Dias', email: 'tatiane.dias@email.com', phone: '+55 11 99100-2012', document: '012.345.678-90', contractId: 12, since: '2025-09-26' },
  { id: 13, name: 'Gustavo Moreira', email: 'gustavo.moreira@email.com', phone: '+55 11 99100-2013', document: '111.222.333-44', contractId: 13, since: '2025-01-15' },
  { id: 14, name: 'Renata Barros', email: 'renata.barros@email.com', phone: '+55 11 99100-2014', document: '222.333.444-55', contractId: 14, since: '2024-11-08' },
  { id: 15, name: 'Logística Express SA', email: 'fiscal@logexpress.com', phone: '+55 11 99100-2015', document: '45.678.901/0001-23', contractId: 15, since: '2025-01-05' },
  { id: 16, name: 'Sandra Vieira', email: 'sandra.vieira@email.com', phone: '+55 11 99100-2016', document: '333.444.555-66', contractId: 16, since: '2025-03-18' },
  { id: 17, name: 'Felipe Castro', email: 'felipe.castro@email.com', phone: '+55 11 99100-2017', document: '444.555.666-77', contractId: 17, since: '2024-12-20' },
  { id: 18, name: 'Mariana Teixeira', email: 'mariana.teixeira@email.com', phone: '+55 11 99100-2018', document: '555.666.777-88', contractId: 18, since: '2025-10-01' },
]

// ---- Contracts (contratos de locação) ---------------------------------------
// One contract per occupied property; status atraso for a couple to drive default rate.

interface RawContract {
  propertyId: number; tenantId: number; start: string; end: string; dueDay: number
  index: Contract['index']; guarantee: Contract['guarantee']; status: Contract['status']
}

const RAW_CONTRACTS: RawContract[] = [
  { propertyId: 1, tenantId: 1, start: '2025-08-15', end: '2027-08-14', dueDay: 5, index: 'IGPM', guarantee: 'fiador', status: 'ativo' },
  { propertyId: 2, tenantId: 2, start: '2025-06-25', end: '2027-06-24', dueDay: 10, index: 'IPCA', guarantee: 'seguro', status: 'ativo' },
  { propertyId: 3, tenantId: 3, start: '2025-07-10', end: '2027-07-09', dueDay: 8, index: 'IGPM', guarantee: 'caucao', status: 'ativo' },
  { propertyId: 4, tenantId: 4, start: '2025-05-12', end: '2028-05-11', dueDay: 1, index: 'IPCA', guarantee: 'seguro', status: 'ativo' },
  { propertyId: 5, tenantId: 5, start: '2025-09-25', end: '2027-09-24', dueDay: 15, index: 'IGPM', guarantee: 'titulo', status: 'ativo' },
  { propertyId: 6, tenantId: 6, start: '2025-10-20', end: '2027-10-19', dueDay: 5, index: 'IPCA', guarantee: 'fiador', status: 'atraso' },
  { propertyId: 7, tenantId: 7, start: '2025-04-28', end: '2027-04-27', dueDay: 10, index: 'IGPM', guarantee: 'seguro', status: 'ativo' },
  { propertyId: 8, tenantId: 8, start: '2025-04-05', end: '2027-04-04', dueDay: 5, index: 'IPCA', guarantee: 'caucao', status: 'ativo' },
  { propertyId: 9, tenantId: 9, start: '2025-06-12', end: '2027-06-11', dueDay: 12, index: 'IGPM', guarantee: 'titulo', status: 'ativo' },
  { propertyId: 10, tenantId: 10, start: '2025-02-22', end: '2027-02-21', dueDay: 8, index: 'IPCA', guarantee: 'seguro', status: 'atraso' },
  { propertyId: 11, tenantId: 11, start: '2025-06-10', end: '2028-06-09', dueDay: 1, index: 'IGPM', guarantee: 'seguro', status: 'ativo' },
  { propertyId: 12, tenantId: 12, start: '2025-09-26', end: '2027-09-25', dueDay: 5, index: 'IPCA', guarantee: 'fiador', status: 'ativo' },
  { propertyId: 7, tenantId: 13, start: '2023-01-15', end: '2025-01-14', dueDay: 10, index: 'IGPM', guarantee: 'fiador', status: 'encerrado' },
  { propertyId: 9, tenantId: 14, start: '2022-11-08', end: '2024-11-07', dueDay: 5, index: 'IGPM', guarantee: 'caucao', status: 'encerrado' },
  { propertyId: 12, tenantId: 15, start: '2023-01-05', end: '2025-01-04', dueDay: 1, index: 'IPCA', guarantee: 'seguro', status: 'encerrado' },
  { propertyId: 3, tenantId: 16, start: '2023-03-18', end: '2025-03-17', dueDay: 8, index: 'IGPM', guarantee: 'fiador', status: 'encerrado' },
  { propertyId: 1, tenantId: 17, start: '2022-12-20', end: '2024-12-19', dueDay: 5, index: 'IGPM', guarantee: 'caucao', status: 'encerrado' },
  { propertyId: 5, tenantId: 18, start: '2025-10-01', end: '2027-09-30', dueDay: 15, index: 'IPCA', guarantee: 'titulo', status: 'ativo' },
]

export const CONTRACTS: Contract[] = RAW_CONTRACTS.map((c, i) => {
  const prop = PROPERTIES.find((p) => p.id === c.propertyId)!
  return {
    id: i + 1,
    code: `CT-${String(2025000 + i + 1)}`,
    propertyId: c.propertyId,
    tenantId: c.tenantId,
    ownerId: prop.ownerId,
    startDate: c.start,
    endDate: c.end,
    rent: prop.rent,
    dueDay: c.dueDay,
    index: c.index,
    guarantee: c.guarantee,
    status: c.status,
  }
})

// ---- Charges (cobranças / faturas) ------------------------------------------
// Generate the last 4 competências for each active/atraso contract so the
// dashboard receivable / default-rate metrics have rich, realistic data.

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function isoDate(y: number, m: number, d: number) {
  return `${y}-${pad2(m)}-${pad2(Math.min(d, 28))}`
}

const NOW = new Date('2026-05-31')

function buildCharges(): Charge[] {
  const out: Charge[] = []
  let id = 1
  const active = CONTRACTS.filter((c) => c.status === 'ativo' || c.status === 'atraso')

  for (const c of active) {
    const prop = PROPERTIES.find((p) => p.id === c.propertyId)!
    // last 4 months including current
    for (let back = 3; back >= 0; back--) {
      const d = new Date(NOW.getFullYear(), NOW.getMonth() - back, 1)
      const y = d.getFullYear()
      const m = d.getMonth() + 1
      const competency = `${y}-${pad2(m)}`
      const dueDate = isoDate(y, m, c.dueDay)
      const due = new Date(dueDate)
      const amount = c.rent + prop.condo + prop.iptu

      let status: Charge['status']
      let paidDate: string | null = null
      if (back === 0) {
        // current month: mostly pending, late contracts overdue
        status = c.status === 'atraso' ? 'atrasada' : 'pendente'
      } else if (c.status === 'atraso' && back <= 1) {
        status = 'atrasada'
      } else {
        status = 'paga'
        paidDate = isoDate(y, m, Math.min(c.dueDay + 2, 28))
      }
      // a couple of older overdue items beyond the late contracts
      if (status === 'atrasada' && due > NOW) status = 'pendente'

      out.push({
        id: id++,
        contractId: c.id,
        competency,
        amount,
        rent: c.rent,
        condo: prop.condo,
        iptu: prop.iptu,
        dueDate,
        paidDate,
        status,
        barcode: `34191.${pad2(c.id)}${pad2(m)} ${String(amount).padStart(5, '0')}.000000 ${y}`,
      })
    }
  }
  return out
}

export const CHARGES: Charge[] = buildCharges()

// ---- Maintenance tickets (chamados) -----------------------------------------

interface RawMaint {
  propertyId: number; contractId: number | null; type: Maintenance['type']; title: string
  description: string; status: Maintenance['status']; priority: Maintenance['priority']
  openedAt: string; scheduledAt: string | null; cost: number
}

const RAW_MAINT: RawMaint[] = [
  { propertyId: 20, contractId: null, type: 'pintura', title: 'Pintura completa do apartamento', description: 'Repintar paredes e teto antes da nova locação.', status: 'agendado', priority: 'media', openedAt: '2026-05-10', scheduledAt: '2026-06-03', cost: 4200 },
  { propertyId: 20, contractId: null, type: 'hidraulica', title: 'Troca de registros do banheiro', description: 'Registros com vazamento; substituir e testar.', status: 'aberto', priority: 'alta', openedAt: '2026-05-22', scheduledAt: null, cost: 850 },
  { propertyId: 21, contractId: null, type: 'estrutural', title: 'Reparo de telhado', description: 'Infiltração no quarto dos fundos após chuvas.', status: 'agendado', priority: 'alta', openedAt: '2026-05-05', scheduledAt: '2026-06-01', cost: 7600 },
  { propertyId: 21, contractId: null, type: 'eletrica', title: 'Revisão do quadro elétrico', description: 'Disjuntores antigos; adequar à norma.', status: 'aberto', priority: 'media', openedAt: '2026-05-18', scheduledAt: null, cost: 2300 },
  { propertyId: 1, contractId: 1, type: 'eletrodomestico', title: 'Conserto do chuveiro elétrico', description: 'Inquilino relatou que o chuveiro parou de aquecer.', status: 'concluido', priority: 'media', openedAt: '2026-04-12', scheduledAt: '2026-04-15', cost: 320 },
  { propertyId: 3, contractId: 3, type: 'hidraulica', title: 'Vazamento na cozinha', description: 'Sifão da pia vazando; trocar e vedar.', status: 'concluido', priority: 'alta', openedAt: '2026-03-28', scheduledAt: '2026-03-30', cost: 480 },
  { propertyId: 7, contractId: 7, type: 'outro', title: 'Manutenção do portão automático', description: 'Motor do portão com ruído e travando.', status: 'agendado', priority: 'baixa', openedAt: '2026-05-20', scheduledAt: '2026-06-05', cost: 690 },
  { propertyId: 6, contractId: 6, type: 'pintura', title: 'Retoque de pintura externa', description: 'Fachada da casa com descascamento pontual.', status: 'aberto', priority: 'baixa', openedAt: '2026-05-25', scheduledAt: null, cost: 1500 },
  { propertyId: 8, contractId: 8, type: 'eletrica', title: 'Tomada sem energia na sala', description: 'Verificar fiação da tomada da TV.', status: 'concluido', priority: 'media', openedAt: '2026-04-02', scheduledAt: '2026-04-04', cost: 260 },
  { propertyId: 2, contractId: 2, type: 'eletrodomestico', title: 'Ar-condicionado sem refrigerar', description: 'Split do quarto principal precisa de carga de gás.', status: 'agendado', priority: 'media', openedAt: '2026-05-15', scheduledAt: '2026-06-02', cost: 540 },
  { propertyId: 11, contractId: 11, type: 'estrutural', title: 'Fissura em parede da loja', description: 'Avaliar fissura próxima à vitrine.', status: 'aberto', priority: 'alta', openedAt: '2026-05-27', scheduledAt: null, cost: 3200 },
  { propertyId: 4, contractId: 4, type: 'hidraulica', title: 'Manutenção preventiva de hidrantes', description: 'Inspeção anual do sistema de combate a incêndio.', status: 'concluido', priority: 'media', openedAt: '2026-03-10', scheduledAt: '2026-03-12', cost: 1800 },
]

export const MAINTENANCE: Maintenance[] = RAW_MAINT.map((m, i) => ({
  id: i + 1,
  code: `OS-${String(4001 + i)}`,
  propertyId: m.propertyId,
  contractId: m.contractId,
  type: m.type,
  title: m.title,
  description: m.description,
  status: m.status,
  priority: m.priority,
  openedAt: m.openedAt,
  scheduledAt: m.scheduledAt,
  cost: m.cost,
}))
