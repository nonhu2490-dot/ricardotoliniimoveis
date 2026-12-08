export type PublishStatus = 'rascunho' | 'publicado' | 'oculto';

export type WatermarkPosition =
  | 'inferior-direito'
  | 'inferior-esquerdo'
  | 'superior-direito'
  | 'superior-esquerdo'
  | 'centro';

export type LightThemeId =
  | 'luxo-contemporaneo'
  | 'minimalista-premium'
  | 'imobiliario-moderno'
  | 'elegancia-classica'
  | 'arquitetura-editorial';

export interface ThemePalette {
  id: LightThemeId;
  nome: string;
  descricao: string;
  corFundo: string;
  corSuperficie: string;
  corBorda: string;
  corTexto: string;
  corDestaque: string;
  corPedra: string;
  fonteTitulo: string;
  fonteTexto: string;
  estiloBotao: 'reto' | 'suave';
  estiloCard: 'galeria' | 'editorial';
}

export const LIGHT_THEMES: Record<LightThemeId, ThemePalette> = {
  'luxo-contemporaneo': {
    id: 'luxo-contemporaneo',
    nome: 'Imobiliário Clássico Claro (Padrão)',
    descricao: 'Fundo branco limpo, grafite escuro, destaque carmim (#BB141A) e dourado clássico.',
    corFundo: '#FFFFFF',
    corSuperficie: '#F7F8FA',
    corBorda: '#EAEAEA',
    corTexto: '#1F242B',
    corDestaque: '#BB141A',
    corPedra: '#6B7280',
    fonteTitulo: 'Red Hat Display',
    fonteTexto: 'Open Sans',
    estiloBotao: 'suave',
    estiloCard: 'galeria',
  },
  'minimalista-premium': {
    id: 'minimalista-premium',
    nome: 'Minimalista Premium',
    descricao: 'Branco puro, linhas finas e contraste limpo de portfólio.',
    corFundo: '#FFFFFF',
    corSuperficie: '#F8F9FB',
    corBorda: '#E5E7EB',
    corTexto: '#16181D',
    corDestaque: '#BB141A',
    corPedra: '#6B7280',
    fonteTitulo: 'Red Hat Display',
    fonteTexto: 'Open Sans',
    estiloBotao: 'suave',
    estiloCard: 'galeria',
  },
  'imobiliario-moderno': {
    id: 'imobiliario-moderno',
    nome: 'Imobiliário Moderno Claro',
    descricao: 'Branco gelo e dourado clássico com proporções arquitetônicas.',
    corFundo: '#FFFFFF',
    corSuperficie: '#F7F8FA',
    corBorda: '#E5E7EB',
    corTexto: '#1B1E23',
    corDestaque: '#BD975A',
    corPedra: '#6B7280',
    fonteTitulo: 'Red Hat Display',
    fonteTexto: 'Open Sans',
    estiloBotao: 'suave',
    estiloCard: 'editorial',
  },
  'elegancia-classica': {
    id: 'elegancia-classica',
    nome: 'Elegância Clássica Clara',
    descricao: 'Branco acetinado, linhas clássicas e bronze discreto.',
    corFundo: '#FAFAFA',
    corSuperficie: '#FFFFFF',
    corBorda: '#E5E7EB',
    corTexto: '#1F242B',
    corDestaque: '#9D7A3B',
    corPedra: '#6B7280',
    fonteTitulo: 'Red Hat Display',
    fonteTexto: 'Open Sans',
    estiloBotao: 'suave',
    estiloCard: 'editorial',
  },
  'arquitetura-editorial': {
    id: 'arquitetura-editorial',
    nome: 'Arquitetura Editorial Clara',
    descricao: 'Papel arquitetônico claro, cinza suave e tipologia moderna.',
    corFundo: '#FFFFFF',
    corSuperficie: '#F7F8FA',
    corBorda: '#E5E7EB',
    corTexto: '#1F242B',
    corDestaque: '#BB141A',
    corPedra: '#6B7280',
    fonteTitulo: 'Red Hat Display',
    fonteTexto: 'Open Sans',
    estiloBotao: 'suave',
    estiloCard: 'galeria',
  },
};

export interface WatermarkSettings {
  ativa: boolean;
  posicao: WatermarkPosition;
  opacidade: number; // 12 to 35
  tamanhoRelativo: number; // 10 to 20 (% of photo width)
  margemProporcional: number; // default 3.5 (% of min dimension)
  sombraDiscreta: boolean;
}

export interface IntegrationsSettings {
  ga4Id: string;
  gtmId: string;
  searchConsoleMeta: string;
  googleAdsId: string;
}

export interface DifferentialItem {
  id: string;
  titulo: string;
  descricao: string;
}

export interface TestimonialItem {
  id: string;
  nome: string;
  contexto: string;
  depoimento: string;
  autorizado: boolean;
}

export type TopMenuActionType = 'finalidade' | 'secao' | 'url';

export interface TopMenuItem {
  id: string;
  label: string;
  enabled: boolean;
  actionType: TopMenuActionType;
  target: string;
}

export type SearchPurposeMode = 'todos' | 'venda' | 'aluguel' | 'temporada' | 'novos' | 'codigo';

export interface SearchPurposeOption {
  id: string;
  label: string;
  enabled: boolean;
  mode: SearchPurposeMode;
}

export interface SearchPropertyTypeOption {
  id: string;
  label: string;
  value: string;
  category: string;
  enabled: boolean;
}

export type SearchShortcutAction = 'codigo' | 'permuta' | 'lancamentos' | 'destaque' | 'url';

export interface SearchShortcutOption {
  id: string;
  label: string;
  enabled: boolean;
  actionType: SearchShortcutAction;
  target?: string;
}

export interface SiteMenusSettings {
  topMenu: TopMenuItem[];
  showVisitButton: boolean;
  visitButtonLabel: string;
  searchPurposes: SearchPurposeOption[];
  searchPropertyTypes: SearchPropertyTypeOption[];
  searchShortcuts: SearchShortcutOption[];
}

export interface BrokerConfig {
  nomeCorretor: string;
  nomeComercial: string;
  creci: string;
  telefonePublico: string;
  telefoneSecundario?: string;
  whatsappConfirmado: boolean;
  whatsappNumero: string;
  emailPublico: string;
  instagramUrl: string;
  instagramHandle: string;
  cidadeRegioes: string;
  enderecoEscritorio?: string;
  bio: string;
  textoInstitucional: string;
  dominio: string;
  logoUrl: string;
  logoTemTransparencia: boolean;
  logoAnteriorUrl?: string;
  fotoCorretorUrl: string;
  assinaturaUrl: string;
  faviconUrl: string;
  heroVideoDesktopUrl: string;
  heroVideoMobileUrl: string;
  heroPosterUrl: string;
  tema: LightThemeId;
  temaCustom: ThemePalette;
  marcaDagua: WatermarkSettings;
  integracoes: IntegrationsSettings;
  siteMenus?: SiteMenusSettings;
  diferenciais: DifferentialItem[];
  depoimentos: TestimonialItem[];
  updatedAt: string;
}

export interface PropertyPhoto {
  id: string;
  nome: string;
  originalUrl: string;
  publicaUrl: string;
  ordem: number;
  capa: boolean;
  marcaAplicada: boolean;
  largura?: number;
  altura?: number;
  ambiente?: string;
  marcaPosicao?: WatermarkPosition;
  marcaOpacidade?: number;
  marcaTamanho?: number;
  processadaEm?: string;
}

export interface DocumentItem {
  id: string;
  nome: string;
  url: string;
  tipo: string;
}

export type PropertyPurpose = 'venda' | 'aluguel' | 'temporada';
export type PropertyType = string;
export type VirtualTourType = 'nenhum' | 'fotografico' | '360' | '3d';

export interface Property {
  id: string;
  slug: string;
  codigo: string;
  titulo: string;
  finalidade: PropertyPurpose;
  tipo: PropertyType;
  preco?: number;
  sobConsulta: boolean;
  cidade: string;
  bairro: string;
  enderecoPublico: string;
  exibirMapa: boolean;
  areaConstruida?: number;
  areaTotal?: number;
  quartos?: number;
  suites?: number;
  banheiros?: number;
  vagas?: number;
  condominio?: number;
  iptu?: number;
  descricao: string;
  diferenciais: string[];
  status: PublishStatus;
  destaque: boolean;
  ordem: number;
  aplicarMarcaDagua: boolean;
  fotos: PropertyPhoto[];
  videoUrl: string;
  videoDuracao?: number;
  plantas: DocumentItem[];
  tourTipo: VirtualTourType;
  tour360Url: string;
  tour3dUrl?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export type DevelopmentStage = 'lancamento' | 'em_obras' | 'pronto';

export interface DevelopmentTypology {
  id: string;
  nomePlanta: string;
  quartos?: number;
  suites?: number;
  areaPrivativa?: number;
  precoAPartir?: number;
  sobConsulta?: boolean;
}

export interface Development {
  id: string;
  slug: string;
  nome: string;
  construtora: string;
  cidade: string;
  bairro: string;
  statusObra: DevelopmentStage;
  entregaPrevista: string;
  precoAPartir?: number;
  sobConsulta: boolean;
  descricao: string;
  diferenciais: string[];
  tipologias: DevelopmentTypology[];
  status: PublishStatus;
  destaque: boolean;
  ordem: number;
  aplicarMarcaDagua: boolean;
  fotos: PropertyPhoto[];
  videoUrl: string;
  videoDuracao?: number;
  plantas: DocumentItem[];
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface LandingPage {
  id: string;
  slug: string;
  titulo: string;
  subtitulo: string;
  ctaTexto: string;
  referenciaTipo: 'imovel' | 'empreendimento';
  referenciaId: string;
  status: PublishStatus;
  acessos: number;
  leadsCount: number;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export type LeadInterest =
  | 'comprar'
  | 'alugar'
  | 'vender'
  | 'investir'
  | 'visita'
  | 'empreendimento'
  | 'informacoes';

export type LeadStatus = 'novo' | 'em_atendimento' | 'agendado' | 'convertido' | 'perdido';

export interface Lead {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  mensagem: string;
  interesse: LeadInterest;
  referenciaTipo?: 'imovel' | 'empreendimento' | 'landing' | 'geral';
  referenciaId?: string;
  referenciaTitulo?: string;
  origem: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  consentimentoLgpd: boolean;
  status: LeadStatus;
  observacoes: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AnalyticsSummary {
  pageViews: number;
  propertyViews: Record<string, number>;
  developmentViews: Record<string, number>;
  landingViews: Record<string, number>;
  whatsappClicks: number;
  shareClicks: number;
  formSubmits: number;
  recentEvents: Array<{
    type: string;
    target?: string;
    source?: string;
    timestamp: string;
  }>;
}

export interface AuditLog {
  id: string;
  acao: string;
  entidade: string;
  entidadeId?: string;
  actorEmail: string;
  createdAt: string;
}

export interface BackupEntry {
  id: string;
  entidade: 'configuracao' | 'imoveis' | 'empreendimentos' | 'landingpages' | 'leads';
  createdAt: string;
  url?: string;
  itemCount: number;
}

export function createDefaultSiteMenusSettings(): SiteMenusSettings {
  return {
    topMenu: [
      { id: 'nav-comprar', label: 'Comprar', enabled: true, actionType: 'finalidade', target: 'venda' },
      { id: 'nav-alugar', label: 'Alugar', enabled: true, actionType: 'finalidade', target: 'aluguel' },
      {
        id: 'nav-empreendimentos',
        label: 'Empreendimentos',
        enabled: true,
        actionType: 'secao',
        target: 'empreendimentos',
      },
      { id: 'nav-assessoria', label: 'Assessoria', enabled: true, actionType: 'secao', target: 'assessoria' },
      { id: 'nav-sobre', label: 'Sobre', enabled: true, actionType: 'secao', target: 'sobre' },
      {
        id: 'nav-atendimento',
        label: 'Atendimento',
        enabled: true,
        actionType: 'secao',
        target: 'atendimento',
      },
    ],
    showVisitButton: true,
    visitButtonLabel: 'Agendar Visita',
    searchPurposes: [
      { id: 'purp-todos', label: 'Todos', enabled: true, mode: 'todos' },
      { id: 'purp-comprar', label: 'Comprar', enabled: true, mode: 'venda' },
      { id: 'purp-alugar', label: 'Alugar', enabled: true, mode: 'aluguel' },
      { id: 'purp-novos', label: 'Novos', enabled: true, mode: 'novos' },
      { id: 'purp-codigo', label: 'Código', enabled: true, mode: 'codigo' },
    ],
    searchPropertyTypes: [
      { id: 'type-apartamento', label: 'Apartamento', value: 'apartamento', category: 'Residencial', enabled: true },
      {
        id: 'type-apto-duplex',
        label: 'Apartamento duplex',
        value: 'apartamento-duplex',
        category: 'Residencial',
        enabled: true,
      },
      { id: 'type-area', label: 'Área', value: 'area', category: 'Residencial', enabled: true },
      { id: 'type-casa', label: 'Casa', value: 'casa', category: 'Residencial', enabled: true },
      { id: 'type-chacara', label: 'Chácara', value: 'chacara', category: 'Residencial', enabled: true },
      { id: 'type-cobertura', label: 'Cobertura', value: 'cobertura', category: 'Residencial', enabled: true },
      { id: 'type-condominio', label: 'Condomínio', value: 'condominio', category: 'Residencial', enabled: true },
      { id: 'type-terreno', label: 'Terreno', value: 'terreno', category: 'Residencial', enabled: true },
      { id: 'type-comercial', label: 'Comercial', value: 'comercial', category: 'Comercial', enabled: true },
      { id: 'type-galpao', label: 'Galpão', value: 'galpao', category: 'Comercial', enabled: true },
      { id: 'type-sala', label: 'Sala Comercial', value: 'sala-comercial', category: 'Comercial', enabled: true },
      { id: 'type-rural', label: 'Rural', value: 'rural', category: 'Rural', enabled: true },
    ],
    searchShortcuts: [
      { id: 'sc-codigo', label: 'Busca por código', enabled: true, actionType: 'codigo' },
      { id: 'sc-permuta', label: 'Troca e Permuta', enabled: true, actionType: 'permuta' },
      { id: 'sc-lancamentos', label: 'Lançamentos', enabled: true, actionType: 'lancamentos' },
    ],
  };
}

export function createInitialBrokerConfig(): BrokerConfig {
  return {
    nomeCorretor: 'Ricardo Tolini',
    nomeComercial: 'Imóveis Tolini',
    creci: '122.471-F',
    telefonePublico: '(19) 99143-7900',
    telefoneSecundario: '(19) 98449-8576',
    whatsappConfirmado: true,
    whatsappNumero: '5519991437900',
    emailPublico: 'vendas.tolini@gmail.com',
    instagramUrl: 'https://www.instagram.com/ricardo_tolini/',
    instagramHandle: '@ricardo_tolini',
    cidadeRegioes: '',
    enderecoEscritorio: 'Rua 8, 507, Centro, Rio Claro - SP',
    bio: '',
    textoInstitucional:
      'Seu sonho, nosso compromisso. Consultoria imobiliária de alto padrão com seleção criteriosa, vídeo real dos imóveis e negociação direta.',
    dominio: '',
    logoUrl: '/assets/logo-imoveis-tolini.svg',
    logoTemTransparencia: true,
    logoAnteriorUrl: '',
    fotoCorretorUrl: 'https://i.postimg.cc/Dzdf7m3M/5519991437900-s-whatsapp-net-A5D538C2DBA7255255068FF26126F440.jpg',
    assinaturaUrl: '',
    faviconUrl: '',
    heroVideoDesktopUrl: '',
    heroVideoMobileUrl: '',
    heroPosterUrl: '',
    tema: 'luxo-contemporaneo',
    temaCustom: { ...LIGHT_THEMES['luxo-contemporaneo'] },
    marcaDagua: {
      ativa: true,
      posicao: 'inferior-direito',
      opacidade: 38,
      tamanhoRelativo: 18,
      margemProporcional: 3.5,
      sombraDiscreta: true,
    },
    integracoes: {
      ga4Id: '',
      gtmId: '',
      searchConsoleMeta: '',
      googleAdsId: '',
    },
    siteMenus: createDefaultSiteMenusSettings(),
    diferenciais: [],
    depoimentos: [],
    updatedAt: new Date().toISOString(),
  };
}
