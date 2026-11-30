import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";
import Footer from "./Footer";
import LeftColumnContent from "./LeftColumnContent";

import "../../styles/layout.css";

export default function PageContainer() {
    return (
        <div>
            <Navbar />
            <div className="page-container">
                <aside className="left-column">
                    <LeftColumnContent />
                </aside>

                <main className="page-content">
                    <section className="background-wrap">
                        <div className="content-container">
                            <Outlet />
                        </div>

                    </section>
                </main>
            </div>
            <Footer />
        </div>
    );
}
