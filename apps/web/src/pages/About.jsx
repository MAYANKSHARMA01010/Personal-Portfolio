export function getServerSideProps() {
    return { redirect: { destination: "/about", permanent: true } };
}

export default function LegacyAbout() {
    return null;
}
