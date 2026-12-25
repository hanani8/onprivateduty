---
title: "Why do we predict mean, variance in VAE?"
created: 2026-12-19
updated: 2026-12-25
---

**Question**: Why does the Encoder of VAE predict the mean ($\mu$) and the variance ($\sigma^2$) instead of directly predicting the latent ($z$)?

# The VAE Paradigm

**What are we doing here?**  
Trying to learn a representation of the input such that when that representation is given we can bring the original back. But not just this, we'd like to bring the "supposed" original back of any point in this representation space of the input.

In mathematical terms, we are trying to model the $p(x)$ - _The True Data Distribution_.  
If you can model it, you can always sample from it indefinitely, and we have a generative model in our midst.

**How do we do this?**  
Build another probability distribution $p_{\theta}(x)$ parameterised by parameters $\theta$ such that $p_{\theta}(x) \approx p(x)$

**What the hell is a latent variable model**?

We rely on data-driven methods to help us approximate the true distribution and there could be certain variables that are part of the model (or the generative process), but which we don't observe, and are therefore not part of the dataset. In such scenarios, which are dime-a-dozen, you model the joint distribution of $x \text{ and } z$ which is $p_{\theta}(x, z)$. 

And the marginal distribution $p_{\theta}(x)$ is $\int_z p_{\theta}(x, z) dz$

$p_{\theta}(x, z)$, then, is called a **latent variable model**. 

Perhaps, the simplest, and most common, latent variable model is one that is specified as factorization with the following structure:

$$
p_{\theta}(x, z) = p_{\theta}(z)p_{\theta}(x|z)
$$
where $p_{\theta}(z)$ is called the prior distribution over $z$, since it is not conditioned on any data $x$

**Are we done?**

Not yet. $p_{\theta}(x) = \int_z p_{\theta}(x,z)\,dz$ has to add up over every possible $z$. The decoder $p(x|z)$ is a neural network, so there is no formula for this integral, and computing it numerically takes exponentially more work with every extra dimension of $z$. So $p_{\theta}(x)$ is **intractable**. The posterior $p_{\theta}(z|x) = \frac{p_{\theta}(x,z)}{p_{\theta}(x)}$ has $p_{\theta}(x)$ in its denominator, so it is intractable too.

A problem is _tractable_ if it can be solved in $O(n^k)$ time for some constant $k$

**Why is $p_{\theta}(z|x)$ intractable?**

So, $p_{\theta}(z)$ is prior, and the $p_{\theta}(x|z)$ is the decoder model which gives the likelihood of $x$ given $z$

Therefore, by Bayes, $p_{\theta}(z|x) = \frac{p_{\theta}(z)p_{\theta}(x|z)}{\int_z p_{\theta}(z)p_{\theta}(x|z) dz}$

The denominator is the culprit.

If try solve it analytically, Unless $p(z)$ and $p_{\theta}(x∣z)$ happen to be one of a tiny handful of "friendly" mathematical pairs that cancel out cleanly, **there is simply no algebraic shortcut**.

If you try to solve it numerically, you'd be exhausted before you can enumerate all of $z$

**Why did we need $p_{\theta}(z|x)$ in the first place?**

Brother, that's how we will escape from the conundrum of intractable $p_{\theta}(x)$. We need it. And we are dependent on $p_{\theta}(z|x)$ to help us estimate $p_{\theta}(x)$

**What's the way out of this intractable posterior inference?**

We introduce a parametric inference model. 

$q_{\phi}(z|x)$

Let's call it the _encoder_ model. Here $\phi$ indicates the parameters of this encoder model/inference model. As opposed to $\theta$ which are the parameters of the generative model/decoder model.

We optimise the variational parameters such that $q_{\phi}(z|x) \approx p_{\theta}(z|x)$

This approximation to the posterior will help us optimise the marginal likelihood $p_{\theta}(x)$ such that we get close to the data distribution $p(x)$

**What does variational mean?**

Variational methods allow us to approximate an intractable posterior distribution. 

The term comes from the **Calculus of Variations**, a branch of mathematics that optimizes over **functions** rather than single numbers

**What's the optimisation goal?**

Maximising the log-likelihood of the marginal.

We know,

$$
\begin{align}
\log p_{\boldsymbol{\theta}}(\mathbf{x}) &= \mathbb{E}_{q_{\phi}(\mathbf{z}|\mathbf{x})} \left[ \log p_{\boldsymbol{\theta}}(\mathbf{x}) \right] \tag{2.5} \\
&= \mathbb{E}_{q_{\phi}(\mathbf{z}|\mathbf{x})} \left[ \log \left[ \frac{p_{\boldsymbol{\theta}}(\mathbf{x}, \mathbf{z})}{p_{\boldsymbol{\theta}}(\mathbf{z}|\mathbf{x})} \right] \right] \tag{2.6} \\
&= \mathbb{E}_{q_{\phi}(\mathbf{z}|\mathbf{x})} \left[ \log \left[ \frac{p_{\boldsymbol{\theta}}(\mathbf{x}, \mathbf{z})}{q_{\phi}(\mathbf{z}|\mathbf{x})} \frac{q_{\phi}(\mathbf{z}|\mathbf{x})}{p_{\boldsymbol{\theta}}(\mathbf{z}|\mathbf{x})} \right] \right] \tag{2.7} \\
&= \underbrace{\mathbb{E}_{q_{\phi}(\mathbf{z}|\mathbf{x})} \left[ \log \left[ \frac{p_{\boldsymbol{\theta}}(\mathbf{x}, \mathbf{z})}{q_{\phi}(\mathbf{z}|\mathbf{x})} \right] \right]}_{\substack{= \mathcal{L}_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{x}) \\ \text{(ELBO)}}} + \underbrace{\mathbb{E}_{q_{\phi}(\mathbf{z}|\mathbf{x})} \left[ \log \left[ \frac{q_{\phi}(\mathbf{z}|\mathbf{x})}{p_{\boldsymbol{\theta}}(\mathbf{z}|\mathbf{x})} \right] \right]}_{= D_{KL}(q_{\phi}(\mathbf{z}|\mathbf{x}) \| p_{\boldsymbol{\theta}}(\mathbf{z}|\mathbf{x}))} \tag{2.8}
\end{align}
$$

(2.5) is free. You are wrapping the $\log p_{\theta}(x)$ in a free expectation.  
(2.6) is via bayes.  
(2.7) is multiply-divide.  
(2.8) is linearity of expectation.

The second term is the KL-Divergence between approximate posterior and true posterior

KL-Divergence is non-negative.

$$
D_{KL}(q_{\phi}(\mathbf{z}|\mathbf{x}) \| p_{\boldsymbol{\theta}}(\mathbf{z}|\mathbf{x})) \ge 0
$$

and equals zero if and only if $q_{\phi}(z|x)$ equals the true posterior distribution

The first term is called _variational lower bound_, also called the Evidence Lower Bound (ELBO):
$$
\mathcal{L}_{\theta, \phi}(x) = \mathbb{E}_{q_{\phi}(z|x)}[\log p_{\theta}(x, z) - \log q_{\phi}(z|x)]
$$
So, $\mathcal{L_{\theta, \phi}(x)} = \log p_{\theta}(x) - D_{KL}(q_{\phi}(z|x) || p_{\theta}(z|x))$, and since KL Divergence is non-negative, the $\mathcal{L_{\theta, \phi}(x)}$ is a lower bound on $\log p_{\theta}(x)$

So, interestingly, KL Divergence determines 2 distances.
1. Distance between true posterior and approximate posterior
2. The Gap between ELBO $\mathcal{L}_{\theta, \phi}(x)$ and marginal log-likelihood $\log p_{\theta}(x)$; this is called the _Tightness of the Bound_
	1. The better $q_{\phi}(z|x)$ approximates the true posterior $p_{\theta}(z|x)$, in terms of KL Divergence, the smaller the gap.

So,
1. Maximising the ELBO lower bound will serve to maximise the marginal likelihood. Our generative model will become better
2. And, it will minimise the KL divergence of the approximation to the posterior. Our encoder will become better

![Computational flow of the ELBO: datapoint x goes through the inference model q(z|x), a sample z goes through the generative model p(x,z), and both feed the objective log p(x,z) − log q(z|x)](vae/elbo-computational-flow.png)

*Figure from Kingma & Welling, [An Introduction to Variational Autoencoders](https://arxiv.org/abs/1906.02691).*

**Further Surgery on ELBO**
$$
\begin{aligned}
\mathcal{L}_{\theta, \phi}(x) &= \mathbb{E}_{q_{\phi}(z|x)}[\log p_{\theta}(x, z) - \log q_{\phi}(z|x)] \\
 
\mathcal{L}_{\theta, \phi}(x) &= \mathbb{E}_{q_{\phi}(z|x)}[\log p_{\theta}(x|z) + \log p_{\theta}(z) - \log q_{\phi}(z|x)] \\

 
\mathcal{L}_{\theta, \phi}(x) &= \mathbb{E}_{q_{\phi}(z|x)}[\log p_{\theta}(x|z) + \log \frac{p_{\theta}(z)}{q_{\phi}(z|x)}] \\

\mathcal{L}_{\theta, \phi}(x) &= \mathbb{E}_{q_{\phi}(z|x)}[\log p_{\theta}(x|z)] + \mathbb{E}_{q_{\phi}(z|x)}[\log \frac{p_{\theta}(z)}{q_{\phi}(z|x)}] \\

\mathcal{L}_{\theta, \phi}(x) &= \mathbb{E}_{q_{\phi}(z|x)}[\log p_{\theta}(x|z)] - \mathbb{E}_{q_{\phi}(z|x)}[\log \frac{q_{\phi}(z|x)}{p_{\theta}(z)}] \\

\mathcal{L}_{\theta, \phi}(x) &= \underbrace{\mathbb{E}_{q_{\phi}(z|x)}[\log p_{\theta}(x|z)]}_{\text{Reconstruction Term}} - \underbrace{D_{KL}(q_{\phi}(z|x)||p_{\theta}(z))}_{\text{KL Divergence}}

\end{aligned}
$$

**Get the Gradients, and Get to Business**

So only thing now left is for us to be able to obtain the gradients of ELBO, and we are in business.

 The cool property of ELBO is it will allow us to jointly optimize both the parameters.

 Given a dataset with i.i.d. data, the ELBO objective is the sum (or average) of individual-datapoint ELBO.

 $$
 \mathcal{L}_{\theta, \phi}(\mathcal{D}) = \sum_{x \in \mathcal{D}} \mathcal{L}_{\theta, \phi}(x)
 $$

With respect to generative model's parameters ($\theta$)
$$
\begin{align*}
\nabla_{\boldsymbol{\theta}}\mathcal{L}_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{x}) &= \nabla_{\boldsymbol{\theta}}\mathbb{E}_{q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})} [\log p_{\boldsymbol{\theta}}(\mathbf{x}, \mathbf{z}) - \log q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})] \\
&= \mathbb{E}_{q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})} [\nabla_{\boldsymbol{\theta}}(\log p_{\boldsymbol{\theta}}(\mathbf{x}, \mathbf{z}) - \log q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x}))] \\
&\simeq \nabla_{\boldsymbol{\theta}}(\log p_{\boldsymbol{\theta}}(\mathbf{x}, \mathbf{z}) - \log q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})) \\
&= \nabla_{\boldsymbol{\theta}}(\log p_{\boldsymbol{\theta}}(\mathbf{x}, \mathbf{z}))
\end{align*}
$$
Step-1 is the Definition.  
Step-2: Since the sampling distribution of the expectation is not dependent on $\theta$, the expectation and the gradient operator commute.  
Step-3: Instead of calculating the exact expectation, just do it over 1 $z$. It is an unbiased estimator of the gradient, though is noisy.  
Step-4: The 2nd term does not depend on $\theta$, so that goes.  
NICE!

With respect to encoder/variational parameters $(\phi)$

$$
\begin{align*}
\nabla_{\boldsymbol{\phi}}\mathcal{L}_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{x}) &= \nabla_{\boldsymbol{\phi}}\mathbb{E}_{q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})} [\log p_{\boldsymbol{\theta}}(\mathbf{x}, \mathbf{z}) - \log q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})] \\
&\neq \mathbb{E}_{q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})} [\nabla_{\boldsymbol{\phi}}(\log p_{\boldsymbol{\theta}}(\mathbf{x}, \mathbf{z}) - \log q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x}))] \\
\end{align*}
$$

**What be the proof?**

What is expectation? It is a weighted sum of the functions or values we are taking expectation of.

Assume $f_{\theta, \phi}(z) =\log⁡{p_{\theta}(x,z)} - \log⁡ q_{\phi}(z|x)$, then $\mathcal{L}_{\theta, \phi}(x) = \mathbb{E}_{q_{\phi}(z|x)}[f_{\theta, \phi}(z)]$

$$
\mathcal{L}_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{x}) = \mathbb{E}_{q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})}\!\left[f_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{z})\right] = \int q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})\, f_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{z})\, d\mathbf{z}
$$

*Why the swap works for $\theta$*

$$
\nabla_{\boldsymbol{\theta}} \int q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})\, f_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{z})\, d\mathbf{z} = \int q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})\, \nabla_{\boldsymbol{\theta}} f_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{z})\, d\mathbf{z} = \mathbb{E}_{q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})}\!\left[\nabla_{\boldsymbol{\theta}} f_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{z})\right]
$$
_Why the swap fails for $\phi$_

$$
\nabla_{\boldsymbol{\phi}} \int q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})\, f_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{z})\, d\mathbf{z} = \underbrace{\int q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})\, \nabla_{\boldsymbol{\phi}} f_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{z})\, d\mathbf{z}}_{\mathbb{E}_{q_{\boldsymbol{\phi}}}\left[\nabla_{\boldsymbol{\phi}} f_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{z})\right]} + \underbrace{\int f_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{z})\, \nabla_{\boldsymbol{\phi}} q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})\, d\mathbf{z}}_{\text{dropped if you just swap}}
$$

Intuitively, nudging $\phi$ doesn't only change the _value_ of the function inside the expectation. It also shifts the _distribution itself_, changing which $z$ values get higher or lower probability weight.  
Moving the gradient operator inside captures the first effect but not the second. 

The REINFORCE method used in RL is another way out of this conundrum. Next, we explain the main way out.

**The Reparameterization Trick to the rescue!**

The ELBO makes itself unavailable to be operated by the gradient operator with $\phi$ parameters. And the issue originates from the fact that the expectation is done over the random sampling of $z$ according to the distribution $q_{\phi}(z|x)$, and we can alleviate this problem if this random sampling is not dependent on $\phi$! Then the distribution upon which we take this expectation is not dependent on the $\phi$ parameters, and we can push the gradient inside the expectation.

How is this done?

Reinterpret the $z$ not as a random draw from the $q_{\phi}(z|x)$ distribution but as a deterministic function of $\phi$ and noise $\epsilon \sim p(\epsilon)$. 
$$
z = g(\epsilon, \phi, x)
$$

Given such change of variable, the expectation can be expressed as $\mathbb{E}_{p(\epsilon)}\!\left[f_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{g(\epsilon, \phi, x)})\right]$

Now, 

$$
\begin{align*}
\nabla_{\boldsymbol{\phi}}\mathbb{E}_{p(\epsilon)} [\log p_{\boldsymbol{\theta}}(\mathbf{x}, \mathbf{z}) - \log q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})]
&= \mathbb{E}_{p(\epsilon)} [\nabla_{\boldsymbol{\phi}}(\log p_{\boldsymbol{\theta}}(\mathbf{x}, \mathbf{z}) - \log q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x}))] \\
&\simeq \nabla_{\phi}f(z) 
\end{align*}
$$
where $z = g(\epsilon, \phi, x)$ and $\epsilon \sim p(\epsilon)$

Beautiful!

![Original vs reparameterized form: z as a random node sampled from q(z|x), versus z = g(φ, x, ε) as a deterministic node with noise ε, through which gradients can flow back to φ](vae/reparameterization-trick.png)

*Figure from Kingma & Welling, [An Introduction to Variational Autoencoders](https://arxiv.org/abs/1906.02691).*

**Rewriting the ELBO after the reparameterisation trick**

$$
\begin{aligned}
\mathcal{L}_{\boldsymbol{\theta},\boldsymbol{\phi}}(\mathbf{x}) &= \mathbb{E}_{q_{\boldsymbol{\phi}}(\mathbf{z}|\mathbf{x})}\!\left[\log⁡{p_{\theta}(x,z)} - \log⁡ q_{\phi}(z|x)\right] \\
&= \mathbb{E}_{p(\epsilon)}\!\left[\log⁡{p_{\theta}(x,z)} - \log⁡ q_{\phi}(z|x)\right]
\end{aligned}
$$
where $z = g(\epsilon, \phi, x)$

**Fixing the choice of $p(\epsilon)$ and the encoder $q_{\phi}(z|x)$**

We know, $z = g(\epsilon, \phi, x)$, where $\epsilon \sim p(\epsilon)$  
The densities of the noise distribution, and the density of the encoder are related in this manner:
$$
\log q_{\phi}(z|x) = \log p(\epsilon) - \log d_{\phi}(x, \epsilon)
$$
where $d_{\phi}(x, \epsilon) = |\det(\frac{\partial z}{\partial \epsilon})|$

1. This could happen in such a way that the region around $\epsilon$ was smaller in its volume than the region around $z$. But since the probability mass is conserved, the probability density of $z$ in that region goes down since its volume has increased. This dynamics is captured in that $d_{\phi}$ term. 

The intuition for this is:
1. $\mathbf{g}$ is an invertible (and differentiable) transformation.
2. A tiny region around a sampled $\boldsymbol{\epsilon}$ in $\boldsymbol{\epsilon}$-space maps one-to-one to a corresponding tiny region around $\mathbf{z}$ in $\mathbf{z}$-space.
3. Suppose the transformed region around $\mathbf{z}$ has a larger volume than the original region around $\boldsymbol{\epsilon}$. Because local probability mass is conserved, the probability of $\mathbf{z}$ landing in that transformed region stays the same. Therefore, its **probability density** $q_{\phi}(\mathbf{z}|\mathbf{x})$ must go down since the same mass is spread over a larger volume. This local volume-scaling factor is captured by $d_{\phi}(\mathbf{x}, \boldsymbol{\epsilon})$.

Anyways, you can choose $g(\cdot)$ such that the $\log d_{\phi}(x, \epsilon)$ is easy to compute resulting in very "good" encoder models $q_{\phi}(z|x)$

We generally choose $q_{\phi}(z|x) = \mathcal{N}(z; \mu, \text{diag}(\sigma^2))$:
$$
(\mu, \log \sigma^2) = \text{EncoderNeuralNet}_{\phi}(x) \\
q_{\phi}(z|x) = \prod_i \mathcal{N}(z_i; \mu_i, \sigma_i^2)
$$
After reparameterization trick, 
$$
\epsilon \sim \mathcal{N}(0, I) \\
(\mu, \log \sigma^2) = \text{EncoderNeuralNet}_{\phi}(x) \\
z = \mu + \sigma \odot \epsilon
$$

PERFECT!

**What the hell happened to the original question?**

The entire math described above breaks the fuck down. The argument is simple. Consider this:

$$
\mathcal{L_{\theta, \phi}(x)} = \log p_{\theta}(x) - D_{KL}(q_{\phi}(z|x) || p_{\theta}(z|x))
$$

If $q_{\phi}(z|x)$ predicts a continuous latent instead of modelling a conditional distribution, then you'd essentially be modelling a Dirac distribution.

Dirac distribution is a degenerate distribution where the 100% of the probability mass is concentrated at 1 point ($x_0$)

The KL Divergence between Dirac and any other well-behaved probability distribution would be $\infty$

That would mean the ELBO $\mathcal{L}_{\theta, \phi}$ is $-\infty$, and no meaningful gradient-based optimization can get us out of that ruckus thereafter. We are done for.

Drop the KL term and you can still train the model perfectly well, but it is then a plain autoencoder, and it is no longer maximising an ELBO.

# The EnCodec Experiments

Let's use EnCodec - the progenitors of the MS-STFT discriminator, and the model that is a direct ancestor of Moshi's Mimi, and Pocket TTS's VAE-GAN. 

![One second of sound goes into the encoder, becomes a 75 × 128 latent, and the decoder turns it back into sound](vae/encodec-overview.png)

1. It is a streaming encoder-decoder architecture with quantized latent space.
2. We throw out the quantisation bottleneck, and replace it with 2 variants.
	1. The Continuous bottleneck: The latent predicted by the encoder goes directly into the decoder.
	2. The VAE bottleneck: The encoder predicts the mean $\mu$ and the log-variance $\log \sigma^2$ (which gives the standard deviation $\sigma$), and we use them to sample a latent, which, then, goes into the decoder.
3. **Encoder**
	- SEANet Encoder: 
		- 1D Conv with Kernel-Size: 7
		- then 4 blocks of (residual unit + strided convolutions), 
		- a 2-layer LSTM, 
		- and a last convolution to 128 channels.
	- Strides are 2, 4, 5, 8 for the "4" Blocks
	- The number of channels double every block, i.e whenever downsampling occurs.
	- Causal all the way, so it can stream. Causality is enabled by left-padding.
4. **Decoder**
	- The mirror image: transposed convolutions with strides 8, 5, 4, 2.
5. **Frame-Rate**
	- 24 kHz audio / ($2 * 4 * 5 * 8 = 320$) = 75 frames per second, 128 channels per frame.
6. **Loss Functions** (_Loss functions as given in the paper; the exact config is from the [audiocraft](https://github.com/facebookresearch/audiocraft) repository_)
	- Waveform L1
	- Multi-scale Mel loss at 5 window sizes (64, 128, 256, 512, 1024).
	- Adversarial (hinge) + feature matching, from the MS-STFT discriminator.
	- VAE only: KL to $\mathcal{N}(0, I)$. Its weight is called $\lambda_{KL}$ below.
7. **Discriminators for Adversarial Training**:
	- An **MS-STFT (multi-scale STFT) discriminator**: 5 small networks, one per window size. 
	- **The five scales** (at 24 kHz; hop is always a quarter of the window): (2048, 1024, 512, 256, 128)
	- A long window measures *pitch* and _harmonics_ whereas a short window catches sudden and short-lived events

8. **Loss Balancing**
	- We assign weights to each of the loss functions. The weights are not multipliers, but how much share of the gradient should each of the loss functions take
		- Waveform L1 = 0.1
		- Multi-scale Mel = 2
		- Adversarial (Hinge) = 4
		- Feature Matching = 4
	- So roughly 1% / 20% / 40% / 40%.
	- KL Loss sits outside the balancer.
	- In short, the balancer measures how big each loss's gradient is, keeps a running average of that size ($\bar{n}_i$ for loss $i$), and rescales the gradients so that each gets its share. For the exact formulation, see the [EnCodec paper](https://arxiv.org/abs/2210.13438).
	- **A real example: why we need it**:
		- From the run with $\lambda_{KL} = 0.03$.

		| Gradient size $\bar{n}_i$ |      Step 2,500      |      Step 5,000      |     Step 10,000      |
		| :------------------------ | :------------------: | :------------------: | :------------------: |
		| L1                        | $5.0 \times 10^{-5}$ | $5.0 \times 10^{-5}$ | $5.0 \times 10^{-5}$ |
		| Mel                       | $3.3 \times 10^{-3}$ | $2.1 \times 10^{-3}$ | $1.4 \times 10^{-3}$ |
		| Adversarial               | $6.5 \times 10^{-3}$ | $3.4 \times 10^{-2}$ | $1.1 \times 10^{-1}$ |
		| Feature matching          | $2.1 \times 10^{-4}$ | $4.9 \times 10^{-4}$ | $8.2 \times 10^{-4}$ |

		- Between step 2,500 and 10,000 the adversarial gradient grows about 18×, feature matching 4×, and mel shrinks 2.4×.
		- L1 doesn't move at all: the gradient of an absolute value is just ±1, so its size never changes.

		**What a plain weighted sum would have done** with the same weights: each loss's share of the gradient, against the share the balancer gives it.

		| Loss             | Step 2,500 | Step 5,000 | Step 10,000 | With the balancer (every step) |
		| :--------------- | :--------: | :--------: | :---------: | :----------------------------: |
		| L1               |   <0.05%   |   <0.05%   |    <0.05%   |              1.0%              |
		| Mel              |   19.8%    |    3.0%    |     0.6%    |             19.8%              |
		| Adversarial      |   77.6%    |   95.6%    |    98.7%    |             39.6%              |
		| Feature matching |    2.5%    |    1.4%    |     0.7%    |             39.6%              |

		- By step 10,000 the adversarial loss would be almost the whole gradient, and reconstruction (mel + L1) under 1%.
		- To fix it by hand you'd have to keep changing the weights as training goes.
		- The balancer does that by itself. This is the factor it multiplies each gradient by:

		| Scale factor     | Step 2,500 | Step 5,000 | Step 10,000 |
		| :--------------- | :--------: | :--------: | :---------: |
		| L1               |    196     |    196     |     196     |
		| Mel              |     60     |     95     |     145     |
		| Adversarial      |     61     |     12     |      3      |
		| Feature matching |   1,873    |    804     |     481     |

9. **Data**
	- English, Hindi and Telugu speech, 2,000 hours each.
	- Random 1 second crops.
10. **Time Steps**
	- 50k steps, batch of 128 on each of 4 GPUs. That's about 1.2 passes over the data.
	- Adam, lr 3e-4, betas (0.5, 0.9). Discriminator is switched on from step 0.
11. **Metrics**
	- On held-out audio:
		- **SI-SDR** (dB, higher is better): how closely the output waveform matches the original, ignoring volume.
		- **Mel distance** (lower is better): how different the two spectrograms are, on a frequency scale close to human hearing.

		| Run                                     | SI-SDR (dB) | Mel distance |
		| --------------------------------------- | ----------- | ------------ |
		| Continuous                              | 16.3        | 0.162        |
		| VAE, $\lambda_{KL} = 0.001$ (collapsed) | 14.8        | 0.188        |
		| VAE, $\lambda_{KL} = 0.01$              | 12.1        | 0.243        |
		| VAE, $\lambda_{KL} = 0.03$              | 10.8        | 0.283        |

## The Continuous Bottleneck
- The encoder's last convolution (kernel=7) makes the latent, and the decoder's first convolution (kernel=7) reads it.
- No noise, no KL. Nothing tells the latent space what shape to be.

![Continuous bottleneck: the encoder's last convolution writes the latent and the decoder's first convolution reads it](vae/encodec-bottleneck-continuous.svg)

**The Training Graphs**

![Training curves for the continuous bottleneck](vae/encodec-continuous-training.png)

**The Examples**

English: original, then reconstruction

<audio controls preload="none" src="/audios/vae/encodec-en-original.wav"></audio>

<audio controls preload="none" src="/audios/vae/encodec-en-continuous.wav"></audio>

Hindi

<audio controls preload="none" src="/audios/vae/encodec-hi-original.wav"></audio>

<audio controls preload="none" src="/audios/vae/encodec-hi-continuous.wav"></audio>

Telugu

<audio controls preload="none" src="/audios/vae/encodec-te-original.wav"></audio>

<audio controls preload="none" src="/audios/vae/encodec-te-continuous.wav"></audio>

## The VAE Bottleneck
- Two 1×1 convs: one predicts $\mu$, one predicts $\log \sigma^2$.
- $z = \mu + \sigma \odot \epsilon$ goes to the decoder.
- First attempt: KL weight ($\lambda_{KL}$) 0.001, warmed up over 5k steps. $\sigma$ starts small ($\log \sigma^2 = -6$).

![VAE bottleneck: two 1×1 convolutions predict μ and log σ², and z = μ + σ ⊙ ε goes to the decoder](vae/encodec-bottleneck-vae.svg)

**The Training Graphs**

Looks perfectly healthy next to the continuous one. That's the trap.

![Training curves for the first VAE run, whose variance collapsed](vae/encodec-vae-collapsed-training.png)

**The Examples**

These are from the first (collapsed) run. They sound fine, which is why it's easy to miss.

English

<audio controls preload="none" src="/audios/vae/encodec-en-vae-collapsed.wav"></audio>

Hindi

<audio controls preload="none" src="/audios/vae/encodec-hi-vae-collapsed.wav"></audio>

Telugu

<audio controls preload="none" src="/audios/vae/encodec-te-vae-collapsed.wav"></audio>

### The Variance Collapse Issue
 The $\sigma$ predicted by the encoder went to almost zero, so the VAE quietly became a deterministic autoencoder.

**How the variance collapse was detected, and calculated**
- Encode held-out audio, look at $\sigma = e^{0.5 \log \sigma^2}$.
- The $\sigma$ was 0.011, while the means were spread over about 0.6. The noise is basically invisible.
- Decoding with a sampled $z$ and with just $\mu$ gave the same score. The sampling does nothing.

### The Unused Channels Issue

**How to count unused channels and active channels**  
_What do we mean by unused?_  
A channel of a latent is unused if the KL divergence between it and $\mathcal{N}(0, \mathcal{I})$ is negligible (below 0.01 nat). A nat is the unit of information when you use the natural log (1 nat ≈ 1.44 bits).
 - KL per channel, averaged over clips and frames:

$$
KL = \frac{1}{2}\left(\mu^2 + \sigma^2 - 1 - \log \sigma^2\right)
$$

- A channel is "active" if its KL is above 0.1 nat.
- All 128 were active in our first (collapsed) VAE, at about 4.2 nats each. So counting channels alone would have said "all good".

### The Diagnosis

- Suspects: KL weight (to force the latent space to be close to $\mathcal{N}(0, \mathcal{I})$) too low, the initialisation of $\mu$ and $\sigma$, and the KL warm-up.
- 4 short runs (10k steps): KL weight 0.03, 0.1, 0.3, and 0.1 again with $\sigma$ starting at 1.

| Run (10k steps)                            | SI-SDR (dB) | What happened                      |
| ------------------------------------------ | ----------- | ---------------------------------- |
| $\lambda_{KL} = 0.03$                      | 7.3         | real noise, only 2 unused channels |
| $\lambda_{KL} = 0.1$                       | 4.6         | 50 unused channels                 |
| $\lambda_{KL} = 0.3$                       | 1.9         | 103 unused channels                |
| $\lambda_{KL} = 0.1$, $\sigma$ starts at 1 | 3.3         | 79 unused channels                 |

- As can be seen, pushing the KL weight too hard we see the *other* problem: channels fall back to the prior $\mathcal{N}(0, \mathcal{I})$ and go unused.
- I did not play with the warm-up length on its own, so that could also help. By warm-up length here, we mean, ramping KL Weight from 0 to the peak value.
- After the short runs, I picked two KL weights for the full 50k runs:
	- $\lambda_{KL} = 0.03$, the smallest weight in the short runs, which left almost every channel in use. The weight in the first (collapsed) VAE was too low.
	- $\lambda_{KL} = 0.01$, for safety, so that we don't overshoot with 0.03. It reconstructed better, which confirms that the KL weight needed to come down a little.
	- Also shorter warm-up (2k).  The hypothesis is majority of the reconstruction happens early on. In that regime, keep the KL weight low, so the reconstruction is helped. But ramp it up quickly so that we build an actual VAE and not a deterministic autoencoder.

**The training graphs, etc... after the fix**

![Training curves for the VAE runs after the fix](vae/encodec-vae-fixed-training.png)

As can be seen, a whole lot of channels go unused in these high KL weight runs. This could be due to 2 reasons:
1. We pushed the KL weight too hard. A little smaller weight than 0.01 would likely help, without going all the way back to 0.001, where the variance collapsed. We haven't tried one in between.
2. More likely, is the fact that the information we are trying to encode is not informational enough to require 75 frames of 128 channels (9600 numbers) for encoding 1 second of audio.

![KL per latent channel for each codec](vae/encodec-vae-channel-kl.png)

| Codec                  | Active channels | Unused (KL < 0.01) | $\sigma$ | Spread of the means | Means vs noise (dB) |
| ---------------------- | --------------- | ------------------ | -------- | ------------------- | ------------------- |
| $\lambda_{KL} = 0.001$ | 128 of 128      | 0                  | 0.011    | 0.61                | 35                  |
| $\lambda_{KL} = 0.01$  | 69 of 128       | 58                 | 0.17     | 0.85                | 14                  |
| $\lambda_{KL} = 0.03$  | 55 of 128       | 73                 | 0.30     | 0.85                | 9                   |
| Pocket TTS             | 32 of 32        | 0                  | 0.12     | 0.92                | 18                  |
| dots.tts AudioVAE      | 128 of 128      | 0                  | 0.31     | 2.17                | 17                  |

- "Means vs noise" is $20 \log_{10}(\text{spread of the means} / \sigma)$: how big the signal in the latent is next to the noise added to it. 14 dB means 5× bigger, 35 dB means 55× (the noise is invisible).
- $\sigma$ and spread are medians over the active channels. 

- **Our EnCodec VAE**:
	- 75 Hz Latents at 128 Channels. 9600 numbers per second of audio
	- Among the 2 runs ($\lambda_{KL} = 0.01$ and 0.03), 0.01 is the one to keep. Real noise, better reconstruction than 0.03.
	- The price: about 4 dB of SI-SDR against the continuous one, and almost half the channels unused.
	
- **Pocket TTS's VAE-GAN**
	- 12.5 Hz Latents at 32 Channels. 400 numbers per second of audio
	- Pocket TTS uses every one of its 32 channels, with real noise.

- **dots.tts's AudioVAE**
	- 25 Hz Latents at 128 Channels. 3200 numbers per second of audio
	- **dots.tts** also has 128 channels, and uses every one, with plenty of noise. Its $\sigma$ is very even: nearly all channels sit between 0.30 and 0.32.

# The Conclusion

We need the VAE's encoder to predict $\mu$ and $\sigma$, but it only makes sense if $\sigma$ is high enough relative to the spread of $\mu$, lest we regress into being a deterministic autoencoder.

Good loss curves don't tell you that. We need to check $\sigma$ and the KL per channel.

Also, too little KL weight: $\sigma$ collapses. Too much: channels go unused. Therefore, we must choose the KL weight and the number of channels based on the information density we seek to encode.

What these experiments do *not* yet show is that the VAE latent is more useful than the continuous one. The continuous one still reconstructs best. The benefit has to be tested downstream, for example by training the same TTS model on each.
