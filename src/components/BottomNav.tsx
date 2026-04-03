import { Home, Calendar, Users, User, UserCircle } from "lucide-react";
import { NavLink } from "./NavLink";

const BottomNav = () => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-zinc-950 border-t border-zinc-800 z-50">
      <div className="mx-auto max-w-lg flex justify-around items-center h-16 px-4">
        <NavLink to="/" icon={Home} label="Início" />
        <NavLink to="/games" icon={Calendar} label="Partidas" />
        <NavLink to="/groups" icon={Users} label="Grupos" />
        <NavLink to="/players" icon={User} label="Jogadores" />
        <NavLink to="/profile" icon={UserCircle} label="Perfil" />
      </div>
    </nav>
  );
};

export default BottomNav;
