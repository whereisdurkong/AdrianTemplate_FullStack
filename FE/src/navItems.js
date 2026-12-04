import {
  House,
  Palette as PaletteIcon,
  PlaceholderIcon,
  SignIn,
  SquaresFour,
  Stack,
  FolderUserIcon,
} from "@phosphor-icons/react";

/*
  Items with `children` become a dropdown group.
  Items with `to` are normal links. Child links don't need an icon.
*/
const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: SquaresFour, badge: 3 },
  { to: "/all-users", label: "User Management", icon: FolderUserIcon },
  {
    label: "Development Components",
    icon: Stack,
    children: [
      { to: "/palette", label: "Palette", icon: PaletteIcon },
      {
        to: "/components",
        label: "Components",
        icon: PlaceholderIcon,
        badge: 1,
      },
      { to: "/register", label: "Register" },
      { to: "/users", label: "Users" },
    ],
  },

  { to: "/logout", label: "Logout", icon: SignIn },
];

export default navItems;
