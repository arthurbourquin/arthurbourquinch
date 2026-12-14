$$

P = A + t \vec{u}
\quad;\quad
Q = B + s \vec{v}
\\[2em]

\overrightarrow{PQ} = Q - P = B - A + s \vec{v} - t \vec{u}
\\[2em]

\begin{cases}
& \overrightarrow{PQ} \perp \vec{u}
\\
& \overrightarrow{PQ} \perp \vec{v}
\end{cases}
\quad\Rightarrow\quad

\begin{cases}
& \vec{u} \cdot \overrightarrow{PQ} = 0
\\
& \vec{v} \cdot \overrightarrow{PQ} = 0
\end{cases}
\quad\Rightarrow\quad
\\[3em]

\begin{cases}
& \vec{u} \cdot (B - A) + s (\vec{u} \cdot \vec{v}) - t (\vec{u} \cdot \vec{u}) = 0
\\[1em]
& \vec{v} \cdot (B - A) + s (\vec{v} \cdot \vec{v}) - t (\vec{u} \cdot \vec{v}) = 0
\end{cases}
\\[3em]


\begin{cases}
& (-\vec{u} \cdot \vec{u}) \, t + (\vec{u} \cdot \vec{v}) \, s = \vec{u} \cdot (B-A)
\\[1em]
& (-\vec{u} \cdot \vec{v}) \, t + (\vec{v} \cdot \vec{v}) \, s = \vec{v} \cdot (B-A)
\end{cases}
\\[3em]


t = \frac{(\vec{u} \cdot \vec{v}) (\vec{v} \cdot (B-A)) - (\vec{v} \cdot \vec{v}) (\vec{u} \cdot (B-A))}{(\vec{u} \cdot \vec{v})^2 - (\vec{u} \cdot \vec{u}) (\vec{v} \cdot \vec{v})}
\\[2em]

s = \frac{(\vec{u} \cdot \vec{v}) (\vec{u} \cdot (B-A)) - (\vec{u} \cdot \vec{u}) (\vec{v} \cdot (B-A))}{(\vec{u} \cdot \vec{v})^2 - (\vec{u} \cdot \vec{u}) (\vec{v} \cdot \vec{v})}
\\[3em]


P = A + \frac{(\vec{u} \cdot \vec{v}) (\vec{v} \cdot (B-A)) - (\vec{v} \cdot \vec{v}) (\vec{u} \cdot (B-A))}{(\vec{u} \cdot \vec{v})^2 - (\vec{u} \cdot \vec{u}) (\vec{v} \cdot \vec{v})} \vec{u}
\\[2em]
Q = B + \frac{(\vec{u} \cdot \vec{v}) (\vec{u} \cdot (B-A)) - (\vec{u} \cdot \vec{u}) (\vec{v} \cdot (B-A))}{(\vec{u} \cdot \vec{v})^2 - (\vec{u} \cdot \vec{u}) (\vec{v} \cdot \vec{v})} \vec{v}

$$

---

$$

d_1 : D_1 + \lambda_1 \vec{d}_1
\quad;\quad
d_2 : D_2 + \lambda_2 \vec{d}_2
\\[2em]

P \text{, point le plus proche de } d_2
\quad;\quad
P \in d_1
\\[2em]

p_1 = \vec{d}_1 \cdot \vec{d}_1
\quad;\quad
p_2 = \vec{d}_2 \cdot \vec{d}_2
\quad;\quad
p_{12} = \vec{d}_1 \cdot \vec{d}_2 \\[1em]
a = \vec{d}_1 \cdot (D_2 - D_1)
\quad;\quad
b = \vec{d}_2 \cdot (D_2 - D_1)
\\[2em]

P = D_1 + 
\frac{b ~ p_{12} - a ~ p_2}{{p_{12}}^2 - p_1 ~ p_2} ~ \vec{d}_1
\\[3em]


P = D_1 + \frac{(\vec{d}_1 \cdot \vec{d}_2) (\vec{d}_2 \cdot (D_2 - D_1)) - (\vec{d}_2 \cdot \vec{d}_2) (\vec{d}_1 \cdot (D_2 - D_1))}{(\vec{d}_1 \cdot \vec{d}_2)^2 - (\vec{d}_1 \cdot \vec{d}_1) (\vec{d}_2 \cdot \vec{d}_2)} \vec{d}_1
\\[2em]



$$


---
---
---


$$



P \cdot \vec{n} + d = 0

$$