"use client"



import Link from "next/link";

import Image from "next/image";

import NavItem, { NavItemInterface } from "../NavItem";

import "./style.css"

import { usePathname, useRouter } from "next/navigation";

import { FaBars } from "react-icons/fa6";

import { useEffect, useState } from "react";

import { getUsuario, logout } from "@/services/auth";



export default function Navbar() {

    const router = useRouter();

    const pathname = usePathname();



    // Controla se o usuário está logado (para mostrar botão Sair)

    const [logado, setLogado] = useState(false);

    // Controla menu mobile aberto/fechado

    const [openMenu, setOpenMenu] = useState<boolean>(false);



    // Atualiza estado de login sempre que a rota mudar

    useEffect(() => {

        setLogado(!!getUsuario());

    }, [pathname]);



    function handleLogout() {

        logout();

        setLogado(false);

        setOpenMenu(false);

        router.push("/login");

    }



    // Links do menu

    const items: NavItemInterface[] = [
        { url: "/", label: "Início" },
        { url: "/recebedor", label: "Recebedor" },
        { url: "/chave-pix", label: "Chave Pix" },
        { url: "/campanhas", label: "Minhas campanhas" },
    ]



    return (

        <header>

            <nav className="navbar">

                <Link href="/" className="logo">

                    <Image

                        src="/logo.svg"

                        width={50}

                        height={50}

                        alt="Logo" />

                </Link>



                <ul className={`nav-items ${openMenu ? 'open' : ''}`}>

                    {items.map((item, index) => (

                        <NavItem

                            key={index}

                            url={item.url}

                            label={item.label}

                            isActive={
                              item.url === "/"
                                ? pathname === "/"
                                : pathname === item.url ||
                                  pathname.startsWith(`${item.url}/`)
                            }

                        />

                    ))}



                    {logado && (

                        <li>

                            <button type="button" className="btn-logout" onClick={handleLogout}>

                                Sair

                            </button>

                        </li>

                    )}

                </ul>



                <button className="btn-mobile" onClick={() => setOpenMenu(!openMenu)}>

                <FaBars />

                </button>

            </nav>

        </header>

    )

}

