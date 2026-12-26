var StepsLibrary = [
  { id: "rocket", q: "Δv = c_e ln(m_i/m_f)", g: "Propulsion", n: "Rocket equation", k: "tsiolkovsky delta v ideal", f: "\\Delta v = c_e \\ln\\frac{m_i}{m_f}", s: [
    ["Momentum stays the same", "m v = (m-\\mu)(v+dv) + \\mu\\,(v-c_e)", "Nothing pushes from outside. In a moment the rocket throws a little gas \\(\\mu\\) backwards at speed \\(c_e\\) and gains a little speed \\(dv\\)."],
    ["Expand", "0 = m\\,dv - \\mu\\,dv - \\mu\\,c_e", "\\(mv\\) is on both sides, and so are \\(+\\mu v\\) and \\(-\\mu v\\). They cancel."],
    ["Drop the tiny term", "m\\,dv = c_e\\,\\mu", "\\(\\mu\\) and \\(dv\\) are both tiny, so \\(\\mu\\,dv\\) is tiny times tiny. It vanishes as the moment gets shorter."],
    ["The rocket loses that gas", "m\\,dv = -c_e\\,dm", "\\(dm\\) is the change of the rocket’s mass. It gets lighter by \\(\\mu\\), so \\(\\mu = -dm\\)."],
    ["Divide by \\(m\\)", "dv = -c_e\\,\\frac{dm}{m}", "Now \\(v\\) is alone on one side and \\(m\\) on the other, so each side can be added up."],
    ["Integrate from start to end", "\\int_{v_i}^{v_f}\\!dv = -c_e\\int_{m_i}^{m_f}\\!\\frac{dm}{m}", "Add up all the little changes of the whole burn. \\(c_e\\) doesn’t change, so it stays in front."],
    ["\\(\\int \\frac{dm}{m} = \\ln m\\)", "\\Delta v = -c_e\\,\\ln\\frac{m_f}{m_i}", "\\(\\ln m_f - \\ln m_i = \\ln\\frac{m_f}{m_i}\\)."],
    ["Flip the fraction", "\\Delta v = c_e\\,\\ln\\frac{m_i}{m_f}", "\\(-\\ln\\frac{a}{b} = \\ln\\frac{b}{a}\\)."]] },
  { id: "isp", q: "I_sp = c_e/g_0", g: "Propulsion", n: "Specific impulse", k: "isp efficiency fuel seconds", f: "I_{sp} = \\frac{c_e}{g_0}", s: [
    ["Thrust from the gas", "F = \\dot{m}\\,c_e", "Every second \\(\\dot{m}\\) kilograms leave at speed \\(c_e\\). Force is momentum per second."],
    ["Push over a time \\(t\\)", "F\\,t = \\dot{m}\\,t\\,c_e", "The total push of the burn is force times time."],
    ["Divide by the weight of that gas", "I_{sp} = \\frac{F\\,t}{\\dot{m}\\,t\\,g_0}", "Specific impulse is the push you get for each newton of propellant, weighed on Earth."],
    ["Put in the push, cancel", "I_{sp} = \\frac{c_e}{g_0}", "\\(\\dot{m}\\,t\\) is above and below. What is left is in seconds."]] },
  { id: "prop", q: "m_p = m_i (1 - e^(-Δv/c_e))", g: "Propulsion", n: "Propellant needed", k: "mass ratio fraction fuel", f: "m_p = m_i\\left(1 - e^{-\\Delta v/c_e}\\right)", s: [
    ["Rocket equation", "\\Delta v = c_e\\ln\\frac{m_i}{m_f}", "Look up Rocket equation for where it comes from."],
    ["Mass ratio", "\\frac{m_i}{m_f} = e^{\\Delta v/c_e}", "Divide by \\(c_e\\), then \\(e\\) to the power of both sides."],
    ["Solve for \\(m_f\\)", "m_f = m_i\\,e^{-\\Delta v/c_e}", "One over \\(e^x\\) is \\(e^{-x}\\)."],
    ["Burnt is start minus end", "m_p = m_i - m_f", "All the mass that is gone was propellant."],
    ["Put in \\(m_f\\)", "m_p = m_i\\left(1 - e^{-\\Delta v/c_e}\\right)", "Take \\(m_i\\) out of both terms."]] },
  { id: "stage", q: "Δv = c_1 ln(m_1/m_2) + c_2 ln(m_3/m_4)", g: "Propulsion", n: "Two stages", k: "staging multistage launcher", f: "\\Delta v = c_1\\ln\\frac{m_1}{m_2} + c_2\\ln\\frac{m_3}{m_4}", s: [
    ["First burn", "v_1 = c_1\\ln\\frac{m_1}{m_2}", "The rocket equation, from full \\(m_1\\) to the end of the first stage \\(m_2\\)."],
    ["Drop the empty stage", "m_3 = m_2 - m_s", "\\(m_s\\) is the empty first stage. It is let go gently, so the speed stays the same."],
    ["Second burn", "v_2 = c_2\\ln\\frac{m_3}{m_4}", "The rocket equation again. It starts lighter, without the dead weight."],
    ["Add the speeds", "\\Delta v = c_1\\ln\\frac{m_1}{m_2} + c_2\\ln\\frac{m_3}{m_4}", "The second burn starts at the speed where the first one ended."]] },
  { id: "thrust", q: "F = m_dot v_e + (p_e - p_a) A_e", g: "Propulsion", n: "Thrust", k: "force engine nozzle pressure", f: "F = \\dot{m}\\,v_e + (p_e - p_a)A_e", s: [
    ["Momentum of the gas", "F_1 = \\dot{m}\\,v_e", "Every second \\(\\dot{m}\\) kilograms leave at speed \\(v_e\\). The rocket is pushed the other way just as hard."],
    ["Pressure at the exit", "F_2 = p_e A_e - p_a A_e", "The gas presses with \\(p_e\\) on the exit area \\(A_e\\). The air outside presses back with \\(p_a\\)."],
    ["Take out \\(A_e\\)", "F_2 = (p_e - p_a)A_e", "In space \\(p_a = 0\\), so the same engine pushes harder there."],
    ["Add both", "F = \\dot{m}\\,v_e + (p_e - p_a)A_e", "The first part is nearly always the big one."]] },
  { id: "nozzle", q: "v_e = sqrt(2 gamma/(gamma - 1) R T_c (1 - (p_e/p_c)^((gamma - 1)/gamma)))", g: "Propulsion", n: "Nozzle exit speed", k: "exhaust velocity isentropic de laval combustion", f: "v_e = \\sqrt{\\frac{2\\gamma}{\\gamma-1}R\\,T_c\\left(1-\\left(\\frac{p_e}{p_c}\\right)^{\\frac{\\gamma-1}{\\gamma}}\\right)}", s: [
    ["Energy stays the same", "c_p T_c = c_p T_e + \\frac{v_e^2}{2}", "In the chamber the gas is hot and nearly still. In the nozzle heat turns into speed."],
    ["Solve for \\(v_e\\)", "v_e = \\sqrt{2 c_p T_c\\left(1-\\frac{T_e}{T_c}\\right)}", "Bring \\(c_p T_e\\) over, take out \\(T_c\\), times 2, square root."],
    ["Ideal gas", "c_p = \\frac{\\gamma R}{\\gamma-1}", "\\(\\gamma\\) is the ratio of the heat capacities. \\(R\\) is the gas constant of this gas, per kilogram."],
    ["No heat lost, no friction", "\\frac{T_e}{T_c} = \\left(\\frac{p_e}{p_c}\\right)^{\\frac{\\gamma-1}{\\gamma}}", "Such a flow is called isentropic. The gas cools as its pressure falls."],
    ["Put both in", "v_e = \\sqrt{\\frac{2\\gamma}{\\gamma-1}R\\,T_c\\left(1-\\left(\\frac{p_e}{p_c}\\right)^{\\frac{\\gamma-1}{\\gamma}}\\right)}", "Hot gas, light gas (a big \\(R\\)) and a high chamber pressure give more speed."]] },
  { id: "climb", q: "Δv = c_e ln(m_i/m_f) - g t", g: "Propulsion", n: "Vertical launch", k: "gravity loss launch dynamics", f: "\\Delta v = c_e\\ln\\frac{m_i}{m_f} - g\\,t", s: [
    ["Thrust against weight", "m\\,\\frac{dv}{dt} = -c_e\\,\\frac{dm}{dt} - m\\,g", "Straight up, gravity pulls against the engine all the time."],
    ["Divide by \\(m\\), times \\(dt\\)", "dv = -c_e\\,\\frac{dm}{m} - g\\,dt", "Now each term has only one thing that changes."],
    ["Integrate over the burn", "\\Delta v = -c_e\\ln\\frac{m_f}{m_i} - g\\,t", "\\(t\\) is how long the engine burns."],
    ["Flip the fraction", "\\Delta v = c_e\\ln\\frac{m_i}{m_f} - g\\,t", "\\(g\\,t\\) is the gravity loss. A short burn loses less."]] },
  { id: "twobody", q: "", g: "Orbits", n: "Two-body problem", k: "equation of motion newton gravity", f: "\\ddot{\\mathbf{r}} = -\\frac{\\mu}{r^3}\\,\\mathbf{r}", s: [
    ["Pull on the satellite", "m\\,\\ddot{\\mathbf{r}}_2 = -\\frac{G M m}{r^3}\\,\\mathbf{r}", "\\(\\mathbf{r}\\) points from the Earth to the satellite. \\(\\frac{\\mathbf{r}}{r}\\) is only the direction, so this is \\(\\frac{GMm}{r^2}\\) towards the Earth."],
    ["Pull on the Earth", "M\\,\\ddot{\\mathbf{r}}_1 = +\\frac{G M m}{r^3}\\,\\mathbf{r}", "Just as strong, the other way."],
    ["Subtract the accelerations", "\\ddot{\\mathbf{r}}_2 - \\ddot{\\mathbf{r}}_1 = -\\frac{G (M+m)}{r^3}\\,\\mathbf{r}", "Divide the first by \\(m\\) and the second by \\(M\\). Since \\(\\mathbf{r} = \\mathbf{r}_2 - \\mathbf{r}_1\\), the left side is \\(\\ddot{\\mathbf{r}}\\)."],
    ["The satellite is tiny", "\\ddot{\\mathbf{r}} = -\\frac{\\mu}{r^3}\\,\\mathbf{r}", "\\(M + m \\approx M\\), and \\(\\mu = GM\\)."]] },
  { id: "angmom", q: "", g: "Orbits", n: "Angular momentum stays the same", k: "conservation kepler second law area", f: "\\mathbf{h} = \\mathbf{r}\\times\\mathbf{v} = \\text{constant}", s: [
    ["Change of \\(\\mathbf{h}\\)", "\\frac{d\\mathbf{h}}{dt} = \\mathbf{v}\\times\\mathbf{v} + \\mathbf{r}\\times\\ddot{\\mathbf{r}}", "The product rule on \\(\\mathbf{r}\\times\\mathbf{v}\\)."],
    ["First part is zero", "\\frac{d\\mathbf{h}}{dt} = \\mathbf{r}\\times\\ddot{\\mathbf{r}}", "A vector crossed with itself is zero."],
    ["Put in gravity", "\\frac{d\\mathbf{h}}{dt} = -\\frac{\\mu}{r^3}\\,\\mathbf{r}\\times\\mathbf{r}", "From Two-body problem."],
    ["Zero again", "\\frac{d\\mathbf{h}}{dt} = 0", "So \\(\\mathbf{h}\\) never changes: the orbit stays in one plane and sweeps equal areas in equal times."]] },
  { id: "energy", q: "varepsilon = v^2/2 - mu/r", g: "Orbits", n: "Orbital energy", k: "conservation specific mechanical", f: "\\varepsilon = \\frac{v^2}{2} - \\frac{\\mu}{r}", s: [
    ["Multiply by the velocity", "\\mathbf{v}\\cdot\\dot{\\mathbf{v}} = -\\frac{\\mu}{r^3}\\,\\mathbf{r}\\cdot\\mathbf{v}", "The dot product of \\(\\mathbf{v}\\) with both sides of Two-body problem."],
    ["Only the lengths matter", "v\\,\\dot{v} = -\\frac{\\mu}{r^2}\\,\\dot{r}", "\\(\\mathbf{v}\\cdot\\dot{\\mathbf{v}} = v\\,\\dot{v}\\) and \\(\\mathbf{r}\\cdot\\mathbf{v} = r\\,\\dot{r}\\)."],
    ["Both are derivatives", "\\frac{d}{dt}\\left(\\frac{v^2}{2}\\right) = \\frac{d}{dt}\\left(\\frac{\\mu}{r}\\right)", "The chain rule, backwards."],
    ["Bring it over", "\\frac{d}{dt}\\left(\\frac{v^2}{2} - \\frac{\\mu}{r}\\right) = 0", "So this difference is the same everywhere on the orbit. It is the energy per kilogram."]] },
  { id: "energya", q: "varepsilon = -mu/(2a)", g: "Orbits", n: "Energy from the size", k: "semi major axis specific", f: "\\varepsilon = -\\frac{\\mu}{2a}", s: [
    ["Same angular momentum", "r_p v_p = r_a v_a", "At perigee and apogee the speed is at a right angle to the radius."],
    ["Same energy", "\\frac{v_p^2}{2} - \\frac{\\mu}{r_p} = \\frac{v_a^2}{2} - \\frac{\\mu}{r_a}", "From Orbital energy."],
    ["Put in \\(v_a\\)", "\\frac{v_p^2}{2}\\left(1 - \\frac{r_p^2}{r_a^2}\\right) = \\frac{\\mu}{r_p} - \\frac{\\mu}{r_a}", "\\(v_a = \\frac{r_p v_p}{r_a}\\) from the first step."],
    ["Solve for \\(\\frac{v_p^2}{2}\\)", "\\frac{v_p^2}{2} = \\frac{\\mu\\,r_a}{r_p (r_p + r_a)}", "\\(r_a^2 - r_p^2 = (r_a - r_p)(r_a + r_p)\\), and \\((r_a - r_p)\\) cancels."],
    ["The long axis", "r_p + r_a = 2 a", "Perigee and apogee are the two ends of the ellipse."],
    ["Put it in the energy", "\\varepsilon = \\frac{\\mu\\,r_a}{2 a\\,r_p} - \\frac{\\mu}{r_p}", "At perigee, but the energy is the same everywhere."],
    ["Simplify", "\\varepsilon = -\\frac{\\mu}{2 a}", "\\(r_a - 2a = -r_p\\). Only the size of the orbit counts, not its shape."]] },
  { id: "circ", q: "v = sqrt(mu/r)", g: "Orbits", n: "Circular orbit speed", k: "velocity satellite", f: "v = \\sqrt{\\frac{\\mu}{r}}", s: [
    ["Gravity keeps it on the circle", "\\frac{G M m}{r^2} = \\frac{m v^2}{r}", "Going round needs a pull towards the middle of \\(\\frac{mv^2}{r}\\). Gravity is the only pull there is."],
    ["Cancel \\(m\\), times \\(r\\)", "\\frac{G M}{r} = v^2", "The mass of the satellite is on both sides. A heavy one and a light one go equally fast."],
    ["Write \\(\\mu = GM\\)", "v^2 = \\frac{\\mu}{r}", "\\(\\mu\\) is measured far more exactly than \\(G\\) or \\(M\\) alone."],
    ["Square root", "v = \\sqrt{\\frac{\\mu}{r}}", "Higher orbits are slower."]] },
  { id: "esc", q: "v_esc = sqrt(2mu/r)", g: "Orbits", n: "Escape speed", k: "velocity leave earth", f: "v_{esc} = \\sqrt{\\frac{2\\mu}{r}}", s: [
    ["Just enough energy", "\\frac{1}{2} m v^2 - \\frac{\\mu m}{r} = 0", "It gets infinitely far and has no speed left there, so its energy is zero. Energy doesn’t change on the way."],
    ["Cancel \\(m\\)", "\\frac{v^2}{2} = \\frac{\\mu}{r}", "Every term has \\(m\\)."],
    ["Times 2, square root", "v_{esc} = \\sqrt{\\frac{2\\mu}{r}}", "\\(\\sqrt2\\) times the circular speed at the same height."]] },
  { id: "vis", q: "v = sqrt(mu(2/r - 1/a))", g: "Orbits", n: "Vis-viva", k: "energy ellipse elliptical velocity", f: "v = \\sqrt{\\mu\\left(\\frac{2}{r}-\\frac{1}{a}\\right)}", s: [
    ["Same energy at both ends", "\\frac{v_p^2}{2} - \\frac{\\mu}{r_p} = \\frac{v_a^2}{2} - \\frac{\\mu}{r_a}", "\\(p\\) is the lowest point of the orbit and \\(a\\) the highest. Energy is the same everywhere."],
    ["Same angular momentum", "v_a = v_p\\,\\frac{r_p}{r_a}", "Gravity pulls straight to the middle, so \\(r\\,v\\) is the same at both ends."],
    ["Put it in, solve for \\(v_p^2\\)", "\\frac{v_p^2}{2} = \\frac{\\mu\\,r_a}{r_p\\,(r_a+r_p)}", "\\(\\frac{1}{r_p}-\\frac{1}{r_a} = \\frac{r_a-r_p}{r_p r_a}\\) and \\(r_a^2-r_p^2 = (r_a-r_p)(r_a+r_p)\\). The \\(r_a-r_p\\) cancels."],
    ["Write \\(r_a+r_p = 2a\\)", "\\frac{v_p^2}{2} - \\frac{\\mu}{r_p} = -\\frac{\\mu}{2a}", "Both ends together are the long axis. So the energy depends only on \\(a\\)."],
    ["True at every point", "\\frac{v^2}{2} - \\frac{\\mu}{r} = -\\frac{\\mu}{2a}", "Energy is the same everywhere, so it holds at any \\(r\\)."],
    ["Solve for \\(v\\)", "v = \\sqrt{\\mu\\left(\\frac{2}{r}-\\frac{1}{a}\\right)}", "On a circle \\(a = r\\), and this becomes \\(\\sqrt{\\mu/r}\\)."]] },
  { id: "conic", q: "r = p/(1 + e cos(theta))", g: "Orbits", n: "Shape of the orbit", k: "conic section ellipse trajectory kepler first law", f: "r = \\frac{p}{1 + e\\cos\\theta},\\quad p = \\frac{h^2}{\\mu}", s: [
    ["Cross with \\(\\mathbf{h}\\)", "\\ddot{\\mathbf{r}}\\times\\mathbf{h} = -\\frac{\\mu}{r^3}\\,\\mathbf{r}\\times\\mathbf{h}", "Both sides of Two-body problem. \\(\\mathbf{h} = \\mathbf{r}\\times\\mathbf{v}\\) never changes."],
    ["Both are derivatives", "\\frac{d}{dt}\\left(\\mathbf{v}\\times\\mathbf{h}\\right) = \\mu\\,\\frac{d}{dt}\\left(\\frac{\\mathbf{r}}{r}\\right)", "Work out \\(\\mathbf{r}\\times(\\mathbf{r}\\times\\mathbf{v})\\) and compare it with the quotient rule on \\(\\frac{\\mathbf{r}}{r}\\)."],
    ["Integrate", "\\mathbf{v}\\times\\mathbf{h} = \\mu\\left(\\frac{\\mathbf{r}}{r} + \\mathbf{e}\\right)", "\\(\\mathbf{e}\\) is the constant that comes with it. It points to the perigee and its length is \\(e\\)."],
    ["Dot with \\(\\mathbf{r}\\)", "h^2 = \\mu\\,(r + r\\,e\\cos\\theta)", "\\(\\mathbf{r}\\cdot(\\mathbf{v}\\times\\mathbf{h}) = h^2\\). \\(\\theta\\) is the angle from the perigee."],
    ["Solve for \\(r\\)", "r = \\frac{h^2/\\mu}{1 + e\\cos\\theta}", "\\(e = 0\\) is a circle, below 1 an ellipse, 1 a parabola, above 1 a hyperbola."]] },
  { id: "ecc", q: "e = (r_a - r_p)/(r_a + r_p)", g: "Orbits", n: "Eccentricity", k: "perigee apogee shape", f: "e = \\frac{r_a - r_p}{r_a + r_p}", s: [
    ["Closest, at \\(\\theta = 0\\)", "r_p = \\frac{p}{1 + e}", "\\(\\cos 0 = 1\\) in Shape of the orbit."],
    ["Farthest, at \\(\\theta = 180°\\)", "r_a = \\frac{p}{1 - e}", "\\(\\cos 180° = -1\\)."],
    ["\\(p\\) is the same", "r_p (1 + e) = r_a (1 - e)", "Solve both for \\(p\\)."],
    ["Collect \\(e\\)", "e\\,(r_a + r_p) = r_a - r_p", "Everything with \\(e\\) on the left."],
    ["Divide", "e = \\frac{r_a - r_p}{r_a + r_p}", "Use distances from the Earth’s centre, not heights."]] },
  { id: "vper", q: "v_p = sqrt(2 mu r_a/(r_p (r_a + r_p)))", g: "Orbits", n: "Speed at perigee", k: "velocity ellipse fastest", f: "v_p = \\sqrt{\\frac{2\\mu\\,r_a}{r_p (r_a + r_p)}}", s: [
    ["Vis-viva at perigee", "v_p^2 = \\mu\\left(\\frac{2}{r_p} - \\frac{1}{a}\\right)", "With \\(r = r_p\\)."],
    ["The long axis", "a = \\frac{r_a + r_p}{2}", "Half of the way from perigee to apogee."],
    ["Put in \\(a\\)", "v_p^2 = 2\\mu\\left(\\frac{1}{r_p} - \\frac{1}{r_a + r_p}\\right)", "2 is in both terms, so it goes in front."],
    ["One fraction", "v_p^2 = \\frac{2\\mu\\,r_a}{r_p (r_a + r_p)}", "\\((r_a + r_p) - r_p = r_a\\)."],
    ["Square root", "v_p = \\sqrt{\\frac{2\\mu\\,r_a}{r_p (r_a + r_p)}}", "At apogee, swap \\(r_a\\) and \\(r_p\\)."]] },
  { id: "period", q: "T = 2pi sqrt(r^3/mu)", g: "Orbits", n: "Orbital period", k: "kepler third law time", f: "T = 2\\pi\\sqrt{\\frac{r^3}{\\mu}}", s: [
    ["Once round in a time \\(T\\)", "v = \\frac{2\\pi r}{T}", "Speed is distance over time, and once round is \\(2\\pi r\\)."],
    ["The speed is known", "\\frac{2\\pi r}{T} = \\sqrt{\\frac{\\mu}{r}}", "From Circular orbit speed."],
    ["Solve for \\(T\\)", "T = 2\\pi r\\,\\sqrt{\\frac{r}{\\mu}}", "Swap \\(T\\) with the root. One over a root flips the fraction inside."],
    ["Bring \\(r\\) under the root", "T = 2\\pi\\sqrt{\\frac{r^3}{\\mu}}", "\\(r = \\sqrt{r^2}\\). This is Kepler’s third law: \\(T^2\\) goes with \\(r^3\\)."]] },
  { id: "geo", q: "r = (mu T^2/(4 pi^2))^(1/3)", g: "Orbits", n: "Radius from the period", k: "geostationary geo height kepler third law", f: "r = \\sqrt[3]{\\frac{\\mu\\,T^2}{4\\pi^2}}", s: [
    ["Orbital period", "T = 2\\pi\\sqrt{\\frac{r^3}{\\mu}}", "Look up Orbital period for where it comes from."],
    ["Square both sides", "T^2 = 4\\pi^2\\,\\frac{r^3}{\\mu}", "The root goes away."],
    ["Solve for \\(r^3\\)", "r^3 = \\frac{\\mu\\,T^2}{4\\pi^2}", "Times \\(\\mu\\), divided by \\(4\\pi^2\\)."],
    ["Cube root", "r = \\sqrt[3]{\\frac{\\mu\\,T^2}{4\\pi^2}}", "For GEO, \\(T\\) is 86 164 s, one turn of the Earth. That gives 42 164 km from the centre."]] },
  { id: "kepler", q: "M = E - e sin(E)", g: "Orbits", n: "Kepler’s equation", k: "mean eccentric anomaly time position", f: "M = E - e\\sin E", s: [
    ["Equal areas in equal times", "\\frac{A}{\\pi a b} = \\frac{M}{2\\pi}", "\\(A\\) is the area swept since perigee, \\(\\pi a b\\) the whole ellipse. \\(M\\) grows evenly with time."],
    ["Stretch it to a circle", "A = \\frac{b}{a}\\,A_c", "An ellipse is a circle of radius \\(a\\), squashed by \\(\\frac{b}{a}\\)."],
    ["Slice minus triangle", "A_c = \\frac{a^2 E}{2} - \\frac{a^2 e\\sin E}{2}", "The slice is seen from the middle with angle \\(E\\). The Earth is \\(a e\\) away from the middle, so a triangle comes off."],
    ["Put them together", "\\frac{M}{2\\pi} = \\frac{a b\\,(E - e\\sin E)}{2\\pi a b}", "\\(\\frac{b}{a}\\,a^2 = a b\\)."],
    ["Cancel", "M = E - e\\sin E", "Angles in radians. \\(E\\) can’t be brought to one side, so it is found with numbers."]] },
  { id: "newton", q: "", g: "Orbits", n: "Solving Kepler’s equation", k: "newton raphson iteration numerical method", f: "E_{n+1} = E_n - \\frac{E_n - e\\sin E_n - M}{1 - e\\cos E_n}", s: [
    ["Make it zero", "f(E) = E - e\\sin E - M", "The right \\(E\\) makes \\(f\\) zero."],
    ["Its slope", "f'(E) = 1 - e\\cos E", "The derivative of \\(\\sin E\\) is \\(\\cos E\\)."],
    ["Follow the slope to zero", "E_{n+1} = E_n - \\frac{f(E_n)}{f'(E_n)}", "Newton’s method: go down the tangent line to where it crosses zero."],
    ["Put both in", "E_{n+1} = E_n - \\frac{E_n - e\\sin E_n - M}{1 - e\\cos E_n}", "Start with \\(E_0 = M\\). A few rounds are enough for most orbits."]] },
  { id: "track", q: "", g: "Ground track", n: "Ground track shift", k: "longitude earth rotation westward node", f: "\\Delta\\lambda = \\frac{2\\pi\\,T}{T_E}", s: [
    ["How fast the Earth turns", "\\omega_E = \\frac{2\\pi}{T_E}", "\\(T_E\\) is 86 164 s, one turn measured against the stars."],
    ["During one orbit", "\\Delta\\lambda = \\omega_E\\,T", "The orbit stays where it is and the Earth turns under it, so the track moves west."],
    ["Put in \\(\\omega_E\\)", "\\Delta\\lambda = \\frac{2\\pi\\,T}{T_E}", "For GEO \\(T = T_E\\): a full turn, so it stays over one place."]] },
  { id: "horizon", q: "cos(lambda) = R/(R + h)", g: "Ground track", n: "How far a satellite sees", k: "visibility coverage horizon footprint", f: "\\cos\\lambda = \\frac{R}{R + h}", s: [
    ["Line to the horizon", "\\text{satellite}\\to\\text{horizon}\\ \\perp\\ R", "It only touches the Earth, so it is at a right angle to the radius there."],
    ["A right triangle", "\\cos\\lambda = \\frac{R}{r}", "\\(\\lambda\\) is the angle at the Earth’s centre. \\(R\\) is next to it and \\(r\\) is the long side."],
    ["Distance from the centre", "r = R + h", "\\(h\\) is the height of the satellite."],
    ["Put it in", "\\cos\\lambda = \\frac{R}{R + h}", "Ground stations need the satellite some degrees above the horizon, so they really see less."]] },
  { id: "node", q: "", g: "Perturbations", n: "Node drift from J2", k: "oblateness raan regression sun synchronous", f: "\\dot{\\Omega} = -\\frac{3}{2}\\,n J_2\\left(\\frac{R}{a(1-e^2)}\\right)^2\\cos i", s: [
    ["The Earth is thicker at the equator", "U = \\frac{\\mu J_2 R^2}{2 r^3}\\left(1 - 3\\sin^2 i\\,\\sin^2 u\\right)", "The extra pull of the bulge. \\(u\\) is the angle along the orbit from the equator."],
    ["Average over one orbit", "\\bar{U} = \\frac{\\mu J_2 R^2}{4 a^3 (1-e^2)^{3/2}}\\left(2 - 3\\sin^2 i\\right)", "What goes back and forth cancels. What is left keeps adding up."],
    ["How that turns the orbit", "\\dot{\\Omega} = \\frac{1}{n a^2\\sqrt{1-e^2}\\,\\sin i}\\,\\frac{\\partial\\bar{U}}{\\partial i}", "One of Lagrange’s planetary equations."],
    ["Take the derivative", "\\frac{\\partial\\bar{U}}{\\partial i} = -\\frac{3\\mu J_2 R^2}{2 a^3 (1-e^2)^{3/2}}\\sin i\\cos i", "The derivative of \\(\\sin^2 i\\) is \\(2\\sin i\\cos i\\)."],
    ["Put it in, with \\(\\mu = n^2 a^3\\)", "\\dot{\\Omega} = -\\frac{3}{2}\\,n J_2\\left(\\frac{R}{a(1-e^2)}\\right)^2\\cos i", "Zero over the poles, \\(i = 90°\\). Above 90° it drifts east, which sun-synchronous orbits use."]] },
  { id: "drag", q: "", g: "Perturbations", n: "Orbit decay from drag", k: "atmosphere air lifetime leo", f: "\\frac{da}{dt} = -\\rho\\,\\frac{C_D A}{m}\\sqrt{\\mu a}", s: [
    ["Drag", "a_D = \\frac{1}{2}\\rho v^2\\,\\frac{C_D A}{m}", "The slowing down from the thin air. \\(\\rho\\) is its density."],
    ["Energy it takes away", "\\frac{d\\varepsilon}{dt} = -a_D\\,v", "Force times speed is power, here for each kilogram."],
    ["Energy of the orbit", "\\frac{d\\varepsilon}{dt} = \\frac{\\mu}{2 a^2}\\,\\frac{da}{dt}", "The derivative of \\(-\\frac{\\mu}{2a}\\), from Energy from the size."],
    ["Set them equal", "\\frac{da}{dt} = -\\rho\\,\\frac{C_D A}{m}\\,\\frac{a^2 v^3}{\\mu}", "Put in \\(a_D\\), then times \\(\\frac{2a^2}{\\mu}\\)."],
    ["Nearly a circle", "\\frac{da}{dt} = -\\rho\\,\\frac{C_D A}{m}\\sqrt{\\mu a}", "\\(v = \\sqrt{\\mu/a}\\), so \\(v^3 = (\\mu/a)^{3/2}\\)."]] },
  { id: "temp", q: "T = (alpha S/(4 varepsilon sigma))^(1/4)", g: "Heat", n: "Satellite temperature", k: "thermal equilibrium sun radiation", f: "T = \\sqrt[4]{\\frac{\\alpha S}{4\\,\\varepsilon\\,\\sigma}}", s: [
    ["Heat in = heat out", "\\alpha S\\,\\pi R^2 = \\varepsilon\\sigma T^4\\,4\\pi R^2", "Sunlight hits only the round shadow \\(\\pi R^2\\). Heat leaves from the whole surface \\(4\\pi R^2\\)."],
    ["Cancel \\(\\pi R^2\\)", "\\alpha S = 4\\,\\varepsilon\\,\\sigma\\,T^4", "The size doesn’t matter."],
    ["Fourth root", "T = \\sqrt[4]{\\frac{\\alpha S}{4\\,\\varepsilon\\,\\sigma}}", "Only the paint matters: \\(\\alpha/\\varepsilon\\)."]] },
  { id: "fspl", q: "L = (4pi d/lambda)^2", g: "Communications", n: "Free-space loss", k: "path link budget antenna signal friis", f: "L = \\left(\\frac{4\\pi d}{\\lambda}\\right)^2", s: [
    ["Power spreads over a ball", "S = \\frac{P_t}{4\\pi d^2}", "At a distance \\(d\\) the same power covers the whole surface \\(4\\pi d^2\\)."],
    ["What a simple antenna catches", "A = \\frac{\\lambda^2}{4\\pi}", "The area an antenna without any gain works with. It comes from antenna theory."],
    ["Received power", "P_r = S A = P_t\\left(\\frac{\\lambda}{4\\pi d}\\right)^2", "Power per area times area."],
    ["Sent over received", "L = \\frac{P_t}{P_r} = \\left(\\frac{4\\pi d}{\\lambda}\\right)^2", "Twice as far is four times the loss, or 6 dB."]] }
];
if (typeof module !== "undefined") module.exports = StepsLibrary;
