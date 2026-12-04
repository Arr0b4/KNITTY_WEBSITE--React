import "../../styles/About.css";

export default function About() {
	return (
		<main className="about" aria-labelledby="aboutTitle">
			<section className="about__hero">
				<p className="about__kicker">ABOUT KNITTY</p>
				<h1 id="aboutTitle" className="about__title">
					MADE BY HAND.
					<br />
					BUILT WITH TIME.
				</h1>
			</section>

            <section className="about__content">
              <p>KNITTY was created for people who love crochet and sharing what they make.</p>
              <p>Explore free patterns, save the designs you want to try, and find step-by-step guides to help you along the way.</p>
              <p>Every maker has something different to contribute. Share your own patterns and discover the people behind other designs.</p>
              <p className="about__signature">KNITTY</p>
            </section>
		</main>
	);
}
