import { TOKEN_ID } from "@/utils/strings";
import {
  URL_ADMIN_CONFIGURATIONS,
  URL_ADMIN_CONTABILITY,
  URL_ADMIN_DIRECTORY,
  URL_ADMIN_DISHES,
  URL_ADMIN_EXPENSES,
  URL_ADMIN_INVENTORY,
  URL_ADMIN_KITCHEN_TYPES,
  URL_ADMIN_ORDERS,
  URL_ADMIN_RECIP_BOOK,
  URL_ADMIN_USERS,
} from "@/utils/urls";
import {
  ContactsOutlined,
  Inventory2Outlined,
  PriceChangeOutlined,
  MenuBookOutlined,
  OutdoorGrillOutlined,
  PeopleOutline,
  PowerSettingsNewOutlined,
  ReceiptLongOutlined,
  RequestQuoteOutlined,
  SetMealOutlined,
  SettingsOutlined,
} from "@mui/icons-material";
import Image from "next/image";
import Link from "next/link";
import type { NextRouter } from "next/router";

const menuItems = [
  { href: URL_ADMIN_DISHES, label: "Platillos", Icon: SetMealOutlined },
  {
    href: URL_ADMIN_KITCHEN_TYPES,
    label: "Cocinas",
    Icon: OutdoorGrillOutlined,
  },
  { href: URL_ADMIN_USERS, label: "Usuarios", Icon: PeopleOutline },
  { href: URL_ADMIN_DIRECTORY, label: "Directorio", Icon: ContactsOutlined },
  { href: URL_ADMIN_ORDERS, label: "Órdenes", Icon: ReceiptLongOutlined },
  { href: URL_ADMIN_INVENTORY, label: "Inventario", Icon: Inventory2Outlined },
  { href: URL_ADMIN_RECIP_BOOK, label: "Recetario", Icon: MenuBookOutlined },
  { href: URL_ADMIN_EXPENSES, label: "Gastos", Icon: PriceChangeOutlined },
  {
    href: URL_ADMIN_CONTABILITY,
    label: "Contabilidad",
    Icon: RequestQuoteOutlined,
  },
  {
    href: URL_ADMIN_CONFIGURATIONS,
    label: "Configurador",
    Icon: SettingsOutlined,
  },
];

const menuButton =
  "relative flex min-h-[2.75rem] w-full items-center justify-center gap-3 rounded-2xl px-2 py-2 font-secondary text-sm font-medium transition-colors hover:bg-aqua/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-dark lg:justify-start lg:px-3";

function MenuAdmin({
  basePath,
  router,
}: {
  basePath: string;
  router: NextRouter;
}) {
  function handleClose() {
    if (!router.isReady) return;
    sessionStorage.removeItem(TOKEN_ID);
    void router.push("/admin");
  }

  return (
    <aside className='sticky left-0 top-0 z-10 flex h-screen w-[70px] shrink-0 flex-col self-start overflow-y-auto border-r border-blue-dark/10 bg-white px-2 py-3 supports-[height:100dvh]:h-[100dvh] lg:w-[20%] lg:px-3'>
      <div className='flex items-center justify-center gap-3 rounded-2xl bg-blue-dark p-2 text-white lg:justify-start lg:p-3'>
        <Image
          src='/logo_con_fondo.png'
          width={44}
          height={44}
          alt='Maris Querida'
          className='h-9 w-9 shrink-0 rounded-xl object-cover xl:h-11 xl:w-11'
        />
        <div className='hidden min-w-0 lg:block'>
          <p className='break-words font-primary text-sm xl:text-base'>
            Administrador
          </p>
          {process.env.version && (
            <p className='mt-0.5 font-secondary text-xs text-white/75'>
              v {process.env.version}
            </p>
          )}
        </div>
      </div>
      <nav aria-label='Administración' className='mt-4 grid gap-1'>
        {menuItems.map(({ href, label, Icon }) => {
          const active = basePath === href || basePath.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              title={label}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`${menuButton} text-blue-dark ${
                active
                  ? "bg-aqua/[0.15] font-semibold ring-1 ring-inset ring-aqua/25"
                  : ""
              }`}
            >
              <Icon fontSize='small' aria-hidden='true' />
              <span className='hidden lg:inline'>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className='mt-auto pt-4'>
        <div className='border-t border-blue-dark/10 pt-2'>
          <button
            type='button'
            title='Cerrar sesión'
            aria-label='Cerrar sesión'
            className={`${menuButton} text-blue-dark`}
            onClick={handleClose}
          >
            <PowerSettingsNewOutlined fontSize='small' aria-hidden='true' />
            <span className='hidden lg:inline'>Cerrar sesión</span>
          </button>
        </div>
      </div>
    </aside>
  );
}

export default MenuAdmin;
